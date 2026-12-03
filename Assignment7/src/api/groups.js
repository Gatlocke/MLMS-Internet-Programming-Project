import { requestJson } from "./profile.js";

function isGroup(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    Number.isInteger(value.id) &&
    value.id > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.classCode === "string" &&
    value.classCode.trim().length > 0
  );
}

export async function fetchGroups(signal) {
  const groups = await requestJson("/api/groups", { signal });

  if (!Array.isArray(groups) || !groups.every(isGroup)) {
    throw new Error("The API returned an invalid groups list.");
  }

  return groups;
}

export async function createGroup(group) {
  const saved = await requestJson("/api/groups", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(group),
  });

  if (!isGroup(saved)) {
    throw new Error("The API returned an invalid saved group.");
  }

  return saved;
}