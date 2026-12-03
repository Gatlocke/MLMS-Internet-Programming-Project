import { useEffect, useState } from "react";
import { fetchProfiles } from "../api/profiles.js";
import ClassTags from "../components/ClassTags.jsx";

export default function Search() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("");
  const [requested, setRequested] = useState([]);
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [groupClass, setGroupClass] = useState("");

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

    const query = filter.trim().toLowerCase();
    const shown = profiles.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.classes.some((c) => c.toLowerCase().includes(query))
    );

  const sendRequest = (id) => {
    setRequested([...requested, id]);
  };

  const createGroup = (e) => {
    e.preventDefault();
    setGroups([...groups, { id: Date.now(), name: groupName, classCode: groupClass }]);
    setGroupName("");
    setGroupClass("");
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
            {p.name}: <ClassTags classes={p.classes} />{" "}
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