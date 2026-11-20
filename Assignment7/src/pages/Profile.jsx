import { useState } from "react";

export default function Profile({ onSave }) {
  const [name, setName] = useState("");
  const [classes, setClasses] = useState("");
  const [saved, setSaved] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const profile = {
      name,
      classes: classes.split(",").map((c) => c.trim()),
    };
    onSave(profile);
    setSaved(profile);
    setName("");
    setClasses("");
  };

  return (
    <div>
      <h2>Create Your Profile</h2>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          placeholder="Classes (comma separated)"
          value={classes}
          onChange={(e) => setClasses(e.target.value)}
          required
        />
        <button type="submit">Save Profile</button>
      </form>
      {saved && (
        <p>
          Saved: {saved.name} ({saved.classes.join(", ")})
        </p>
      )}
    </div>
  );
}