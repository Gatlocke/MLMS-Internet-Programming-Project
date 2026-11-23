import { useState } from "react";

export default function Profile({ onSave }) {
  const [name, setName] = useState("");
  const [classes, setClasses] = useState("");
  const [saved, setSaved] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError("");
    setSaved(null);

    try {
      const profile = await onSave({
        name: name.trim(),
        classes: classes.split(",").map((code) => code.trim()),
      });

      setSaved(profile);
      setName("");
      setClasses("");
    } catch (err) {
      if (err?.name === "TimeoutError" || err instanceof TypeError) {
        setError(
          "The save could not be confirmed. Check that the API is running, and check Search before retrying because the profile may have been saved."
        );
      } else {
        setError(err instanceof Error ? err.message : "Unable to save profile.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2>Create Your Profile</h2>

      <form onSubmit={handleSubmit} aria-busy={saving}>
        <fieldset disabled={saving}>
          <legend>Student details</legend>

          <div>
            <label htmlFor="profile-name">Name</label>
            <input
              id="profile-name"
              placeholder="Your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
              required
            />
          </div>

          <div>
            <label htmlFor="profile-classes">Class codes</label>
            <input
              id="profile-classes"
              placeholder="COSC-3351, COSC-3300"
              value={classes}
              onChange={(event) => setClasses(event.target.value)}
              aria-describedby="profile-classes-help"
              required
            />
            <p id="profile-classes-help">
              Enter 1–20 class codes separated by commas. Each code may contain up to 30 characters.
            </p>
          </div>

          <button type="submit">
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </fieldset>
      </form>

      {error && <p role="alert">{error}</p>}

      {saved && (
        <p role="status">
          Saved to database: {saved.name} ({saved.classes.join(", ")})
          {" — Profile ID: "}{saved.id}
        </p>
      )}
    </div>
  );
}