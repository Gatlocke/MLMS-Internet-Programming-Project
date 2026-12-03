function isProfile(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    Number.isInteger(value.id) &&
    value.id > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    Array.isArray(value.classes) &&
    value.classes.length > 0 &&
    value.classes.every(
      (code) => typeof code === "string" && code.trim().length > 0
    )
  );
}

export async function requestJson(url, options = {}) {
  const timeout = AbortSignal.timeout(10000);
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeout])
    : timeout;

  const response = await fetch(url, { ...options, signal });

  const data = await response.json().catch(() => {
    throw new Error("The API returned an unreadable response. Check that the backend is running.");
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

export async function fetchProfiles(signal) {
  const profiles = await requestJson("/api/profiles", { signal });

  if (!Array.isArray(profiles) || !profiles.every(isProfile)) {
    throw new Error("The API returned an invalid profiles list.");
  }

  return profiles;
}

export async function createProfile(profile) {
  const saved = await requestJson("/api/profiles", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });

  if (!isProfile(saved)) {
    throw new Error("The API returned an invalid saved profile.");
  }

  return saved;
}