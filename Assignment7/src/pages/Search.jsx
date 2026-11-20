import { useEffect, useState } from "react";

export default function Search({ extraProfiles = [] }) {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("");
  const [requested, setRequested] = useState([]);
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [groupClass, setGroupClass] = useState("");

  useEffect(() => {
    fetch("/data/profiles.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        console.log(data);
        setProfiles(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const allProfiles = [...profiles, ...extraProfiles];

  const shown = allProfiles.filter((p) =>
    p.classes.some((c) => c.toLowerCase().includes(filter.toLowerCase()))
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
        placeholder="Filter by class code"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      <ul>
        {shown.map((p) => (
          <li key={p.id}>
            {p.name}: {p.classes.join(", ")}{" "}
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