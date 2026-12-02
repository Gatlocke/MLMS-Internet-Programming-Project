import { useEffect, useState } from "react";
import { fetchProfiles } from "../api/profiles.js";
import {
  fetchGroups,
  createGroup as saveGroup,
} from "../api/groups.js";

export default function Search() {
  // Profile state
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("");
  const [requested, setRequested] = useState([]);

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
              ? "The request timed out. Check that the API is running and reopen Search to try again."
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

  // Temporary study request functionality.
  const sendRequest = (id) => {
    setRequested((previous) => [...previous, id]);
  };

  // Create and save a study group through the API.
  const createGroup = async (event) => {
    event.preventDefault();

    if (savingGroup || groupsLoading) return;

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

      {loading && <p role="status">Loading profiles...</p>}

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

            <button
              onClick={() => sendRequest(p.id)}
              disabled={requested.includes(p.id)}
            >
              {requested.includes(p.id)
                ? "Requested"
                : "Request to Study"}
            </button>
          </li>
        ))}
      </ul>

      <hr />

      <h2>Create a Study Group</h2>

      <form
        onSubmit={createGroup}
        aria-busy={savingGroup}
      >
        <fieldset disabled={savingGroup || groupsLoading}>
          <legend>Study group details</legend>

          <div>
            <label htmlFor="group-name">
              Group name
            </label>

            <input
              id="group-name"
              placeholder="Group name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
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
              onChange={(e) => setGroupClass(e.target.value)}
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