import { useEffect, useState } from "react";
import { fetchProfiles } from "../api/profile.js";
import ClassTags from "../components/ClassTags.jsx";
import { fetchGroups, createGroup as saveGroup } from "../api/groups.js";
import { fetchRequests, sendRequest as saveRequest } from "../api/requests.js";
import RequestsPanel from "../components/RequestsPanel.jsx";

const STATUS_LABEL = {
  pending: "Requested",
  accepted: "Accepted",
  declined: "Declined",
};

export default function Search() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("");
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [groupClass, setGroupClass] = useState("");
  const [groupError, setGroupError] = useState(null);

  const [myProfileId, setMyProfileId] = useState(() => {
    try {
      return localStorage.getItem("myProfileId") || "";
    } catch {
      return "";
    }
  });
  const [requests, setRequests] = useState([]);
  const [requestError, setRequestError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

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

  useEffect(() => {
    const controller = new AbortController();
    fetchGroups(controller.signal)
      .then(setGroups)
      .catch((err) => {
        if (err.name !== "AbortError") setGroupError(err.message);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!myProfileId) {
      setRequests([]);
      return;
    }
    const controller = new AbortController();
    fetchRequests(myProfileId, controller.signal)
      .then(setRequests)
      .catch((err) => {
        if (err.name !== "AbortError") setRequestError(err.message);
      });
    return () => controller.abort();
  }, [myProfileId, reloadKey]);

  const query = filter.trim().toLowerCase();
  const shown = profiles.filter(
    (p) =>
      p.name.toLowerCase().includes(query) ||
      p.classes.some((c) => c.toLowerCase().includes(query))
  );

  const createGroup = async (e) => {
    e.preventDefault();
    setGroupError(null);
    try {
      const saved = await saveGroup({ name: groupName, classCode: groupClass });
      setGroups((current) => [saved, ...current]);
      setGroupName("");
      setGroupClass("");
    } catch (err) {
      setGroupError(err.message);
    }
  };

  const chooseProfile = (id) => {
    setMyProfileId(id);
    try {
      localStorage.setItem("myProfileId", id);
    } catch {
      // storage unavailable; the choice just won't be remembered
    }
  };

  const requestToStudy = async (toProfileId) => {
    setRequestError(null);
    try {
      await saveRequest({ fromProfileId: Number(myProfileId), toProfileId });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setRequestError(err.message);
    }
  };

  const requestButton = (p) => {
    const existing = requests.find(
      (r) => r.fromProfileId === Number(myProfileId) && r.toProfileId === p.id
    );
    return (
      <button
        onClick={() => requestToStudy(p.id)}
        disabled={!myProfileId || p.id === Number(myProfileId) || Boolean(existing)}
      >
        {existing ? STATUS_LABEL[existing.status] : "Request to Study"}
      </button>
    );
  };

  return (
    <div>
      <h2>Find a Study Group</h2>
      {loading && <p>Loading profiles...</p>}
      {error && <p>Could not load profiles: {error}</p>}

      <label>
        I am:{" "}
        <select value={myProfileId} onChange={(e) => chooseProfile(e.target.value)}>
          <option value="">Choose your profile</option>
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      {requestError && <p>Error: {requestError}</p>}

      <input
        placeholder="Search by name or class code"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      {profiles.length > 0 && shown.length === 0 && <p>No matching students.</p>}
      <ul>
        {shown.map((p) => (
          <li key={p.id}>
            {p.name}: <ClassTags classes={p.classes} />{" "}
            {requestButton(p)}
          </li>
        ))}
      </ul>

      <h2>Create a Study Group</h2>
      <form onSubmit={createGroup}>
        <input
          placeholder="Group name"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          required
        />
        <input
          placeholder="Class code"
          value={groupClass}
          onChange={(e) => setGroupClass(e.target.value)}
          required
        />
        <button type="submit">Create Group</button>
      </form>
      {groupError && <p>Error: {groupError}</p>}

      <h2>Study Groups</h2>
      <ul>
        {groups.map((g) => (
          <li key={g.id}>
            {g.name} ({g.classCode})
          </li>
        ))}
      </ul>

      <RequestsPanel
        myProfileId={myProfileId}
        requests={requests}
        onChanged={() => setReloadKey((k) => k + 1)}
      />
    </div>
  );
}