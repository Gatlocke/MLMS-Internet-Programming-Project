async function requestJson(url, options = {}) {
  const timeout = AbortSignal.timeout(10000);

  const signal = options.signal
    ? AbortSignal.any([options.signal, timeout])
    : timeout;

  const response = await fetch(url, {
    ...options,
    signal,
    credentials: "same-origin",
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an unreadable response.");
  }

  if (!response.ok) {
    const error = new Error(
      data.error || `Request failed (${response.status}).`
    );

    error.status = response.status;
    throw error;
  }

  return data;
}

// Register a new user.
export function registerUser(credentials) {
  return requestJson("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });
}

// Log in an existing user.
export function loginUser(credentials) {
  return requestJson("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });
}

// Retrieve the currently authenticated user.
export async function fetchCurrentUser(signal) {
  try {
    return await requestJson("/api/auth/me", {
      signal,
    });
  } catch (error) {
    if (error.status === 401) {
      return null;
    }

    throw error;
  }
}

// Log out the current user.
export function logoutUser() {
  return requestJson("/api/auth/logout", {
    method: "POST",
  });
}