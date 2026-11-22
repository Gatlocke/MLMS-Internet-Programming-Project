import { Router } from "express";
import { pool } from "./db.js";
import { validateProfile } from "./validation.js";

export const profilesRouter = Router();

// GET /api/profiles — read all saved profiles.
profilesRouter.get("/", async (_req, res) => {
  const result = await pool.query(
    "SELECT id, name, classes FROM profiles ORDER BY id ASC"
  );

  res.status(200).json(result.rows);
});

// GET /api/profiles/:id — read one saved profile.
profilesRouter.get("/:id", async (req, res) => {
  const rawId = req.params.id;

  if (typeof rawId !== "string" || !/^[1-9]\d*$/.test(rawId)) {
    res.status(400).json({ error: "Profile ID must be a positive integer." });
    return;
  }

  const id = Number(rawId);

  if (!Number.isSafeInteger(id) || id > 2147483647) {
    res.status(400).json({ error: "Profile ID is outside the supported range." });
    return;
  }

  const result = await pool.query(
    "SELECT id, name, classes FROM profiles WHERE id = $1",
    [id]
  );

  if (result.rows.length === 0) {
    res.status(404).json({ error: "Profile not found." });
    return;
  }

  res.status(200).json(result.rows[0]);
});

// POST /api/profiles — validate and save a new profile.
profilesRouter.post("/", async (req, res) => {
  if (!req.is("application/json")) {
    res.status(415).json({ error: "Content-Type must be application/json." });
    return;
  }

  const validation = validateProfile(req.body);

  if (!validation.ok) {
    res.status(400).json({ error: validation.error });
    return;
  }

  const { name, classes } = validation.value;

  const result = await pool.query(
    "INSERT INTO profiles (name, classes) VALUES ($1, $2) RETURNING id, name, classes",
    [name, classes]
  );

  const profile = result.rows[0];

  res
    .location(`/api/profiles/${profile.id}`)
    .status(201)
    .json(profile);
});