import type { Request, RequestHandler } from "express";
import { pool } from "./db.js";
import { hashToken } from "./security.js";

export const SESSION_COOKIE = "study_group_session";

export type AuthUser = {
  id: number;
  username: string;
};

// Retrieve the session token from the request cookie.
export function getSessionToken(req: Request): string | null {
  const cookies = req.headers.cookie;

  if (!cookies) {
    return null;
  }

  for (const cookie of cookies.split(";")) {
    const [name, ...parts] = cookie.trim().split("=");

    if (name === SESSION_COOKIE) {
      const token = parts.join("=");

      return /^[a-f0-9]{64}$/.test(token)
        ? token
        : null;
    }
  }

  return null;
}

// Custom authentication middleware.
export const requireAuth: RequestHandler = async (
  req,
  res,
  next
) => {
  const token = getSessionToken(req);

  if (!token) {
    res.status(401).json({
      error: "Authentication required. Please log in.",
    });
    return;
  }

  const tokenHash = hashToken(token);

  const result = await pool.query(
    `SELECT users.id, users.username
     FROM sessions
     INNER JOIN users
       ON sessions.user_id = users.id
     WHERE sessions.token_hash = $1
       AND sessions.expires_at > CURRENT_TIMESTAMP`,
    [tokenHash]
  );

  if (result.rows.length === 0) {
    res.status(401).json({
      error: "Invalid or expired session. Please log in.",
    });
    return;
  }

  res.locals.user = result.rows[0] as AuthUser;

  next();
};