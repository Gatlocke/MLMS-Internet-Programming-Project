import { useState } from "react";
import { respondToRequest } from "../api/requests.js";

export default function RequestsPanel({ myProfileId, requests, onChanged }) {
  const [error, setError] = useState(null);

  if (!myProfileId) return null;

  const me = Number(myProfileId);
  const incoming = requests.filter((r) => r.toProfileId === me);
  const outgoing = requests.filter((r) => r.fromProfileId === me);

  const respond = async (id, status) => {
    setError(null);
    try {
      await respondToRequest(id, { profileId: me, status });
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>My Requests</h2>
      {error && <p>Error: {error}</p>}

      <h3>Received</h3>
      {incoming.length === 0 ? (
        <p>No requests yet.</p>
      ) : (
        <ul>
          {incoming.map((r) => (
            <li key={r.id}>
              {r.fromName} wants to study with you ({r.status}){" "}
              {r.status === "pending" && (
                <>
                  <button onClick={() => respond(r.id, "accepted")}>Accept</button>{" "}
                  <button onClick={() => respond(r.id, "declined")}>Decline</button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <h3>Sent</h3>
      {outgoing.length === 0 ? (
        <p>You haven’t sent any requests.</p>
      ) : (
        <ul>
          {outgoing.map((r) => (
            <li key={r.id}>
              You asked {r.toName}: {r.status}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}