import { useEffect, useState } from "react";

export default function Search() {
  const [profiles, setProfiles] = useState([]);
  const [filter, setFilter] = useState("");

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
            {p.name}: {p.classes.join(", ")}
          </li>
        ))}
      </ul>
    </div>
  );
}