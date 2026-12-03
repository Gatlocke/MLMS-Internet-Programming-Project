import { requestJson } from "./profile.js";

const STATUSES = ["pending", "accepted", "declined"];

function isRequest(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    Number.isInteger(value.id) &&
    Number.isInteger(value.fromProfileId) &&
    Number.isInteger(value.toProfileId) &&
    typeof value.fromName === "string" &&
    typeof value.toName === "string" &&
    STATUSES.includes(value.status)
  );
}

export async function fetchRequests(profileId, signal) {
  const requests = await requestJson(
    `/api/requests?profileId=${encodeURIComponent(profileId)}`,
    { signal }
  );

  if (!Array.isArray(requests) || !requests.every(isRequest)) {
    throw new Error("The API returned an invalid requests list.");
  }

  return requests;
}

export async function sendRequest({ fromProfileId, toProfileId }) {
  const saved = await requestJson("/api/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fromProfileId, toProfileId }),
  });

  if (!isRequest(saved)) {
    throw new Error("The API returned an invalid saved request.");
  }

  return saved;
}

export async function respondToRequest(id, { profileId, status }) {
  const updated = await requestJson(`/api/requests/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profileId, status }),
  });

  if (!isRequest(updated)) {
    throw new Error("The API returned an invalid updated request.");
  }

  return updated;
}