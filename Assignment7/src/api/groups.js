function isGroup(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    Number.isInteger(value.id) &&
    value.id > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.class_code === "string" &&
    value.class_code.trim().length > 0
  );
}

async function requestJson(url, options = {}) {
  const timeout = AbortSignal.timeout(10000);

  const signal = options.signal
    ? AbortSignal.any([options.signal, timeout])
    : timeout;

  const response = await fetch(url, {
    ...options,
    signal,
  });

  const data = await response.json().catch(() => {
    throw new Error(
      "The API returned an unreadable response. Check that the backend is running."
    );
  });

  if (!response.ok) {
    throw new Error(
      typeof data?.error === "string"
        ? data.error
        : `Request failed with status ${response.status}.`
    );
  }

  return data;
}

// Retrieve all saved study groups.
export async function fetchGroups(signal) {
  const groups = await requestJson("/api/groups", { signal });

  if (!Array.isArray(groups) || !groups.every(isGroup)) {
    throw new Error("The API returned an invalid study groups list.");
  }

  return groups;
}

// Create and permanently save a study group.
export async function createGroup(group) {
  const saved = await requestJson("/api/groups", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(group),
  });

  if (!isGroup(saved)) {
    throw new Error("The API returned an invalid saved study group.");
  }

  return saved;
}