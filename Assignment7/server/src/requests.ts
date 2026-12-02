import { Router } from "express";
import { pool } from "./db.js";
import { requireAuth } from "./authMiddleware.js";
import type { AuthUser } from "./authMiddleware.js";

export const requestsRouter = Router();

// Require authentication for all study request endpoints.
requestsRouter.use(requireAuth);


// GET /api/requests/sent
// Retrieve requests sent by the authenticated user.

requestsRouter.get("/sent", async (_req, res) => {
  const user = res.locals.user as AuthUser;

  const result = await pool.query(
    `SELECT
       sr.id,
       sr.recipient_profile_id,
       p.name AS recipient_name,
       sr.status,
       sr.created_at
     FROM study_requests sr
     JOIN profiles p
       ON sr.recipient_profile_id = p.id
     WHERE sr.sender_user_id = $1
     ORDER BY sr.created_at DESC`,
    [user.id]
  );

  res.status(200).json(result.rows);
});


// GET /api/requests/received
// Retrieve requests received by the authenticated user.

requestsRouter.get("/received", async (_req, res) => {
  const user = res.locals.user as AuthUser;

  const result = await pool.query(
    `SELECT
       sr.id,
       sr.sender_user_id,
       COALESCE(sp.name, u.username) AS sender_name,
       sr.recipient_profile_id,
       sr.status,
       sr.created_at
     FROM study_requests sr
     JOIN profiles p
       ON sr.recipient_profile_id = p.id
     JOIN users u
       ON sr.sender_user_id = u.id
     LEFT JOIN profiles sp
       ON sp.user_id = u.id
     WHERE p.user_id = $1
     ORDER BY sr.created_at DESC`,
    [user.id]
  );

  res.status(200).json(result.rows);
});


// POST /api/requests
// Send a study request to another student's profile.

requestsRouter.post("/", async (req, res) => {
  if (!req.is("application/json")) {
    res.status(415).json({
      error: "Content-Type must be application/json.",
    });
    return;
  }

  const user = res.locals.user as AuthUser;
  const recipientId = req.body?.recipient_profile_id;

  if (
    typeof recipientId !== "number" ||
    !Number.isSafeInteger(recipientId) ||
    recipientId <= 0 ||
    recipientId > 2147483647
  ) {
    res.status(400).json({
      error: "A valid recipient profile ID is required.",
    });
    return;
  }

  // Verify that the recipient exists.
  const recipient = await pool.query(
    `SELECT id, user_id
     FROM profiles
     WHERE id = $1`,
    [recipientId]
  );

  if (recipient.rows.length === 0) {
    res.status(404).json({
      error: "Recipient profile not found.",
    });
    return;
  }

  // Prevent requests to profiles without an account.
  if (recipient.rows[0].user_id === null) {
    res.status(409).json({
      error: "This profile is not associated with a registered account.",
    });
    return;
  }

  // Prevent users from sending requests to themselves.
  if (recipient.rows[0].user_id === user.id) {
    res.status(400).json({
      error: "You cannot send a study request to yourself.",
    });
    return;
  }

  // Save the request and prevent duplicates.
  const result = await pool.query(
    `INSERT INTO study_requests (
       sender_user_id,
       recipient_profile_id
     )
     VALUES ($1, $2)
     ON CONFLICT (
       sender_user_id,
       recipient_profile_id
     ) DO NOTHING
     RETURNING
       id,
       sender_user_id,
       recipient_profile_id,
       status,
       created_at`,
    [user.id, recipientId]
  );

  if (result.rows.length === 0) {
    res.status(409).json({
      error: "You have already sent a request to this student.",
    });
    return;
  }

  res.status(201).json(result.rows[0]);
});
// PATCH /api/requests/:id
// Accept or decline a received study request.

requestsRouter.patch("/:id", async (req, res) => {
  if (!req.is("application/json")) {
    res.status(415).json({
      error: "Content-Type must be application/json.",
    });
    return;
  }

  const user = res.locals.user as AuthUser;
  const rawId = req.params.id;

  const requestId = Number(rawId);
  const status = req.body?.status;

  // Validate the request ID.
  if (
    !/^[1-9]\d*$/.test(rawId) ||
    !Number.isSafeInteger(requestId) ||
    requestId > 2147483647
  ) {
    res.status(400).json({
      error: "Invalid study request ID.",
    });
    return;
  }

  // Only accepted or declined are permitted.
  if (status !== "accepted" && status !== "declined") {
    res.status(400).json({
      error: "Status must be accepted or declined.",
    });
    return;
  }

  // Update only pending requests belonging to the recipient.
  const result = await pool.query(
    `UPDATE study_requests sr
     SET status = $1
     FROM profiles p
     WHERE sr.recipient_profile_id = p.id
       AND sr.id = $2
       AND p.user_id = $3
       AND sr.status = 'pending'
     RETURNING
       sr.id,
       sr.sender_user_id,
       sr.recipient_profile_id,
       sr.status,
       sr.created_at`,
    [status, requestId, user.id]
  );

  if (result.rows.length === 0) {
    res.status(404).json({
      error: "Pending study request not found or unavailable.",
    });
    return;
  }

  res.status(200).json(result.rows[0]);
});