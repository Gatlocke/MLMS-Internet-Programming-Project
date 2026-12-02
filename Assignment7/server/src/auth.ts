import { Router } from "express";
import type { Response } from "express";
import { pool } from "./db.js";

import {
  hashPassword,
  verifyPassword,
  generateToken,
  hashToken,
} from "./security.js";

import {
  requireAuth,
  getSessionToken,
  SESSION_COOKIE,
} from "./authMiddleware.js";

export const authRouter = Router();

const SESSION_DURATION = 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

// Validate registration and login credentials.
function validateCredentials(body: unknown) {
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return null;
  }

  const input = body as Record<string, unknown>;

  if (
    typeof input.username !== "string" ||
    typeof input.password !== "string"
  ) {
    return null;
  }

  const username = input.username.trim().toLowerCase();
  const password = input.password;

  if (!/^[a-z0-9_]{3,50}$/.test(username)) {
    return null;
  }

  if (
    password.length < 8 ||
    password.length > 128
  ) {
    return null;
  }

  return { username, password };
}

// Create an authenticated session.
async function createSession(
  userId: number,
  res: Response
) {
  const token = generateToken();
  const tokenHash = hashToken(token);

  const expiresAt = new Date(
    Date.now() + SESSION_DURATION
  );

  await pool.query(
    `INSERT INTO sessions
       (token_hash, user_id, expires_at)
     VALUES ($1, $2, $3)`,
    [tokenHash, userId, expiresAt]
  );

  res.cookie(SESSION_COOKIE, token, {
    ...cookieOptions,
    maxAge: SESSION_DURATION,
  });
}

// Require JSON for credential submissions.
authRouter.use((req, res, next) => {
  if (
    req.method === "POST" &&
    req.path !== "/logout" &&
    !req.is("application/json")
  ) {
    res.status(415).json({
      error: "Content-Type must be application/json.",
    });
    return;
  }

  next();
});

// POST /api/auth/register
authRouter.post("/register", async (req, res) => {
  const credentials = validateCredentials(req.body);

  if (!credentials) {
    res.status(400).json({
      error:
        "Username must contain 3 to 50 letters, numbers, or underscores. Password must contain 8 to 128 characters.",
    });
    return;
  }

  const { username, password } = credentials;
  const passwordHash = await hashPassword(password);

  const result = await pool.query(
    `INSERT INTO users (username, password_hash)
     VALUES ($1, $2)
     ON CONFLICT (username) DO NOTHING
     RETURNING id, username`,
    [username, passwordHash]
  );

  if (result.rows.length === 0) {
    res.status(409).json({
      error: "Username is already registered.",
    });
    return;
  }

  const user = result.rows[0];

  await createSession(user.id, res);

  res.status(201).json(user);
});

// POST /api/auth/login
authRouter.post("/login", async (req, res) => {
  const credentials = validateCredentials(req.body);

  if (!credentials) {
    res.status(400).json({
      error: "Invalid username or password format.",
    });
    return;
  }

  const { username, password } = credentials;

  const result = await pool.query(
    `SELECT id, username, password_hash
     FROM users
     WHERE username = $1`,
    [username]
  );

  const user = result.rows[0];

  // Perform password verification even for unknown usernames.
  const fallbackHash =
    "0".repeat(32) + ":" + "0".repeat(128);

  const validPassword = await verifyPassword(
    password,
    user?.password_hash ?? fallbackHash
  );

  if (!user || !validPassword) {
    res.status(401).json({
      error: "Invalid username or password.",
    });
    return;
  }

  await createSession(user.id, res);

  res.status(200).json({
    id: user.id,
    username: user.username,
  });
});

// GET /api/auth/me
authRouter.get("/me", requireAuth, (_req, res) => {
  res.status(200).json(res.locals.user);
});

// POST /api/auth/logout
authRouter.post("/logout", async (req, res) => {
  const token = getSessionToken(req);

  if (token) {
    await pool.query(
      "DELETE FROM sessions WHERE token_hash = $1",
      [hashToken(token)]
    );
  }

  res.clearCookie(SESSION_COOKIE, cookieOptions);

  res.status(200).json({
    message: "Successfully logged out.",
  });
});