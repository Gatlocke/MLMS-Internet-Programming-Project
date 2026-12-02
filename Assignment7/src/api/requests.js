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
    throw new Error(
      "The server returned an unreadable response."
    );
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


// Retrieve study requests sent by the current user.
export async function fetchSentRequests(signal) {
  const data = await requestJson(
    "/api/requests/sent",
    { signal }
  );

  if (!Array.isArray(data)) {
    throw new Error("Invalid sent requests response.");
  }

  return data;
}


// Retrieve study requests received by the current user.
export async function fetchReceivedRequests(signal) {
  const data = await requestJson(
    "/api/requests/received",
    { signal }
  );

  if (!Array.isArray(data)) {
    throw new Error("Invalid received requests response.");
  }

  return data;
}


// Send a study request to another student.
export function sendStudyRequest(recipientProfileId) {
  return requestJson("/api/requests", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      recipient_profile_id: recipientProfileId,
    }),
  });
}
// Accept or decline a received study request.
export function updateStudyRequest(requestId, status) {
  return requestJson(`/api/requests/${requestId}`, {
    method: "PATCH",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      status,
    }),
  });
}