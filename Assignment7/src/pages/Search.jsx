import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchProfiles } from "../api/profiles.js";

import {
  fetchGroups,
  createGroup as saveGroup,
} from "../api/groups.js";

import {
  fetchSentRequests,
  fetchReceivedRequests,
  sendStudyRequest,
  updateStudyRequest,
} from "../api/requests.js";

export default function Search({ user }) {
  // Profile state
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("");

 // Study request state
const [sentRequests, setSentRequests] = useState([]);
const [receivedRequests, setReceivedRequests] = useState([]);
const [requestsLoading, setRequestsLoading] = useState(true);
const [requestsError, setRequestsError] = useState("");
const [requestError, setRequestError] = useState("");
const [requestSuccess, setRequestSuccess] = useState("");

// Prevent multiple outgoing study requests.
const [sendingRequest, setSendingRequest] = useState(null);

// Prevent multiple request status updates.
const [updatingRequest, setUpdatingRequest] = useState(null);

  // Study group state
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [groupClass, setGroupClass] = useState("");
  const [groupFilter, setGroupFilter] = useState("");

  const [groupsLoading, setGroupsLoading] = useState(true);
  const [groupsError, setGroupsError] = useState("");
  const [savingGroup, setSavingGroup] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [groupSuccess, setGroupSuccess] = useState("");

  // Retrieve student profiles.
  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    fetchProfiles(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setProfiles(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(
            err?.name === "TimeoutError"
              ? "The request timed out. Check that the API is running."
              : err instanceof Error
                ? err.message
                : "Unable to load profiles."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  // Retrieve study groups from PostgreSQL.
  useEffect(() => {
    const controller = new AbortController();

    setGroupsLoading(true);
    setGroupsError("");

    fetchGroups(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setGroups(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setGroupsError(
            err instanceof Error
              ? err.message
              : "Unable to load study groups."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setGroupsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  // Retrieve sent and received study requests.
  useEffect(() => {
    const controller = new AbortController();

    setSentRequests([]);
    setReceivedRequests([]);
    setRequestsError("");
    setRequestError("");
    setRequestSuccess("");

    if (!user) {
      setRequestsLoading(false);
      return () => controller.abort();
    }

    setRequestsLoading(true);

    Promise.all([
      fetchSentRequests(controller.signal),
      fetchReceivedRequests(controller.signal),
    ])
      .then(([sent, received]) => {
        if (!controller.signal.aborted) {
          setSentRequests(sent);
          setReceivedRequests(received);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setRequestsError(
            err instanceof Error
              ? err.message
              : "Unable to load study requests."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setRequestsLoading(false);
        }
      });

    return () => controller.abort();
  }, [user]);

  // Filter student profiles by class code.
  const shown = profiles.filter((p) =>
    p.classes.some((c) =>
      c.toLowerCase().includes(filter.trim().toLowerCase())
    )
  );

  // Filter study groups by name or class code.
  const shownGroups = groups.filter((g) => {
    const search = groupFilter.trim().toLowerCase();

    return (
      g.name.toLowerCase().includes(search) ||
      g.class_code.toLowerCase().includes(search)
    );
  });

  // Determine whether a request has already been sent.
  const hasRequested = (profileId) => {
    return sentRequests.some(
      (request) =>
        request.recipient_profile_id === profileId
    );
  };

  // Send a persistent study request through the API.
  const sendRequest = async (profile) => {
    if (
      !user ||
      sendingRequest !== null ||
      requestsLoading ||
      requestsError ||
      hasRequested(profile.id)
    ) {
      return;
    }

    setSendingRequest(profile.id);
    setRequestError("");
    setRequestSuccess("");

    try {
      const saved = await sendStudyRequest(profile.id);

      setSentRequests((previous) => [
        {
          ...saved,
          recipient_name: profile.name,
        },
        ...previous,
      ]);

      setRequestSuccess(
        `Study request successfully sent to ${profile.name}.`
      );
    } catch (err) {
      if (
        err?.name === "TimeoutError" ||
        err instanceof TypeError
      ) {
        setRequestError(
          "The request could not be confirmed. Refresh the page before retrying."
        );
      } else {
        setRequestError(
          err instanceof Error
            ? err.message
            : "Unable to send study request."
        );
      }
    } finally {
      setSendingRequest(null);
    }
  };
// Accept or decline a received study request.
const respondToRequest = async (requestId, status) => {
  if (
    !user ||
    updatingRequest !== null ||
    requestsLoading ||
    requestsError
  ) {
    return;
  }

  setUpdatingRequest(requestId);
  setRequestError("");
  setRequestSuccess("");

  try {
    const updated = await updateStudyRequest(
      requestId,
      status
    );

    setReceivedRequests((previous) =>
      previous.map((request) =>
        request.id === requestId
          ? {
              ...request,
              status: updated.status,
            }
          : request
      )
    );

    setRequestSuccess(
      `Study request successfully ${updated.status}.`
    );
  } catch (err) {
    if (
      err?.name === "TimeoutError" ||
      err instanceof TypeError
    ) {
      setRequestError(
        "The update could not be confirmed. Refresh the page before retrying."
      );
    } else {
      setRequestError(
        err instanceof Error
          ? err.message
          : "Unable to update study request."
      );
    }
  } finally {
    setUpdatingRequest(null);
  }
};


  // Create and save a study group through the API.
  const createGroup = async (event) => {
    event.preventDefault();

    if (!user || savingGroup || groupsLoading) return;

    setSavingGroup(true);
    setSaveError("");
    setGroupSuccess("");

    try {
      const saved = await saveGroup({
        name: groupName.trim(),
        class_code: groupClass.trim(),
      });

      setGroups((previous) => [...previous, saved]);

      setGroupName("");
      setGroupClass("");
      setGroupFilter("");

      setGroupSuccess(
        `Study group "${saved.name}" was successfully created.`
      );
    } catch (err) {
      if (
        err?.name === "TimeoutError" ||
        err instanceof TypeError
      ) {
        setSaveError(
          "The save could not be confirmed. Refresh the page and check the study group list before retrying."
        );
      } else {
        setSaveError(
          err instanceof Error
            ? err.message
            : "Unable to create study group."
        );
      }
    } finally {
      setSavingGroup(false);
    }
  };

  return (
    <div>
      <h2>Find a Study Group</h2>

      {!user && (
        <p>
          <Link to="/login">Log in</Link> or{" "}
          <Link to="/register">register</Link> to create
          study groups and send study requests.
        </p>
      )}

      {loading && (
        <p role="status">Loading profiles...</p>
      )}

      {error && (
        <p role="alert">
          Could not load profiles: {error}
        </p>
      )}

      <label htmlFor="profile-filter">
        Filter students by class code
      </label>

      <input
        id="profile-filter"
        placeholder="Filter by class code"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />

      {!loading && !error && shown.length === 0 && (
        <p>No matching student profiles found.</p>
      )}

      <ul>
        {shown.map((p) => (
          <li key={p.id}>
            {p.name}: {p.classes.join(", ")}{" "}

            {user && (
              <button
                type="button"
                onClick={() => sendRequest(p)}
                disabled={
                  hasRequested(p.id) ||
                  sendingRequest !== null ||
                  requestsLoading ||
                  Boolean(requestsError)
                }
              >
                {hasRequested(p.id)
                  ? "Requested"
                  : sendingRequest === p.id
                    ? "Sending..."
                    : "Request to Study"}
              </button>
            )}
          </li>
        ))}
      </ul>

      {user && requestError && (
        <p role="alert">{requestError}</p>
      )}

      {user && requestSuccess && (
        <p role="status">{requestSuccess}</p>
      )}

      {user && (
        <>
          <hr />

          <h2>My Study Requests</h2>

          {requestsLoading && (
            <p role="status">Loading study requests...</p>
          )}

          {requestsError && (
            <p role="alert">
              Could not load study requests: {requestsError}
            </p>
          )}

          <h3>Sent Requests</h3>

          {!requestsLoading &&
            !requestsError &&
            sentRequests.length === 0 && (
              <p>You have not sent any study requests.</p>
            )}

          <ul>
  {receivedRequests.map((request) => (
    <li key={request.id}>
      From: {request.sender_name} | Status:{" "}
      {request.status}

      {request.status === "pending" && (
        <div>
          <button
            type="button"
            disabled={updatingRequest !== null}
            onClick={() =>
              respondToRequest(
                request.id,
                "accepted"
              )
            }
          >
            Accept
          </button>

          {" "}

          <button
            type="button"
            disabled={updatingRequest !== null}
            onClick={() =>
              respondToRequest(
                request.id,
                "declined"
              )
            }
          >
            Decline
          </button>

          {updatingRequest === request.id && (
            <span role="status">
              {" "}Updating...
            </span>
          )}
        </div>
      )}
    </li>
  ))}
</ul>

          <h3>Received Requests</h3>

          {!requestsLoading &&
            !requestsError &&
            receivedRequests.length === 0 && (
              <p>You have not received any study requests.</p>
            )}

          <ul>
            {receivedRequests.map((request) => (
              <li key={request.id}>
                From: {request.sender_name} | Status:{" "}
                {request.status}
              </li>
            ))}
          </ul>
        </>
      )}

      <hr />

      {user ? (
        <>
          <h2>Create a Study Group</h2>

          <form
            onSubmit={createGroup}
            aria-busy={savingGroup}
          >
            <fieldset
              disabled={savingGroup || groupsLoading}
            >
              <legend>Study group details</legend>

              <div>
                <label htmlFor="group-name">
                  Group name
                </label>

                <input
                  id="group-name"
                  placeholder="Group name"
                  value={groupName}
                  onChange={(e) =>
                    setGroupName(e.target.value)
                  }
                  maxLength={120}
                  required
                />
              </div>

              <div>
                <label htmlFor="group-class">
                  Class code
                </label>

                <input
                  id="group-class"
                  placeholder="COSC-3353"
                  value={groupClass}
                  onChange={(e) =>
                    setGroupClass(e.target.value)
                  }
                  maxLength={30}
                  required
                />
              </div>

              <button type="submit">
                {savingGroup ? "Creating..." : "Create Group"}
              </button>
            </fieldset>
          </form>

          {saveError && (
            <p role="alert">{saveError}</p>
          )}

          {groupSuccess && (
            <p role="status">{groupSuccess}</p>
          )}
        </>
      ) : (
        <>
          <h2>Create a Study Group</h2>

          <p>
            You must be logged in to create a study group.
          </p>

          <Link to="/login">Log In</Link>
        </>
      )}

      <hr />

      <h2>Study Groups</h2>

      <label htmlFor="group-filter">
        Search study groups
      </label>

      <input
        id="group-filter"
        placeholder="Search by name or class code"
        value={groupFilter}
        onChange={(e) => setGroupFilter(e.target.value)}
      />

      {groupsLoading && (
        <p role="status">Loading study groups...</p>
      )}

      {groupsError && (
        <p role="alert">
          Could not load study groups: {groupsError}
        </p>
      )}

      {!groupsLoading &&
        !groupsError &&
        shownGroups.length === 0 && (
          <p>No matching study groups found.</p>
        )}

      <ul>
        {shownGroups.map((g) => (
          <li key={g.id}>
            {g.name} ({g.class_code})
          </li>
        ))}
      </ul>
    </div>
  );
}