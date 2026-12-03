import { useEffect, useState } from "react";
import { fetchProfiles } from "../api/profile.js";
import ClassTags from "../components/ClassTags.jsx";
import { fetchGroups, createGroup as saveGroup } from "../api/groups.js";

export default function Search() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("");
  const [requested, setRequested] = useState([]);
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [groupClass, setGroupClass] = useState("");
  const [groupError, setGroupError] = useState(null);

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

    const query = filter.trim().toLowerCase();
    const shown = profiles.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.classes.some((c) => c.toLowerCase().includes(query))
    );

  const sendRequest = (id) => {
    setRequested([...requested, id]);
  };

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

  return (
    <div>
      <h2>Find a Study Group</h2>
      {loading && <p>Loading profiles...</p>}
      {error && <p>Could not load profiles: {error}</p>}
      <input
        placeholder="Search by name or class code"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      {profiles.length > 0 && shown.length === 0 && <p>No matching students.</p>}
      <ul>
        {shown.map((p) => (
          <li key={p.id}>
            <ClassTags classes={p.classes} />{" "}
            <button
              onClick={() => sendRequest(p.id)}
              disabled={requested.includes(p.id)}
            >
              {requested.includes(p.id) ? "Requested" : "Request to Study"}
            </button>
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

      <h2>Study Groups</h2>
      <ul>
        {groups.map((g) => (
          <li key={g.id}>
            {g.name} ({g.classCode})
          </li>
        ))}
      </ul>
    </div>
  );
}