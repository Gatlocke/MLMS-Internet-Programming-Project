import { useEffect, useState } from "react";

export default function Search() {
  const [profiles, setProfiles] = useState([]);
  const [filter, setFilter] = useState("");
  const [requested, setRequested] = useState([]);
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [groupClass, setGroupClass] = useState("");

  useEffect(() => {
    fetch("/data/profiles.json")
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setProfiles(data);
      });
  }, []);

  const shown = profiles.filter((p) =>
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