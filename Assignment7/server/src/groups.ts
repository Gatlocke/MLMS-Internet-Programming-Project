import { Router } from "express";
import { pool } from "./db.js";
import { validateGroup } from "./validation.js";
import { requireAuth } from "./authMiddleware.js";

export const groupsRouter = Router();

// GET /api/groups - Retrieve all saved study groups.
groupsRouter.get("/", async (_req, res) => {
  const result = await pool.query(
    "SELECT id, name, class_code, created_at FROM study_groups ORDER BY id ASC"
  );

  res.status(200).json(result.rows);
});

// GET /api/groups/:id - Retrieve a specific study group.
groupsRouter.get("/:id", async (req, res) => {
  const rawId = req.params.id;

  if (typeof rawId !== "string" || !/^[1-9]\d*$/.test(rawId)) {
    res.status(400).json({
      error: "Group ID must be a positive integer.",
    });
    return;
  }

  const id = Number(rawId);

  if (!Number.isSafeInteger(id) || id > 2147483647) {
    res.status(400).json({
      error: "Group ID is outside the supported range.",
    });
    return;
  }

  const result = await pool.query(
    "SELECT id, name, class_code, created_at FROM study_groups WHERE id = $1",
    [id]
  );

  if (result.rows.length === 0) {
    res.status(404).json({
      error: "Study group not found.",
    });
    return;
  }

  res.status(200).json(result.rows[0]);
});

// POST /api/groups - Validate and save a new study group.
groupsRouter.post("/", requireAuth, async (req, res) => {
  if (!req.is("application/json")) {
    res.status(415).json({
      error: "Content-Type must be application/json.",
    });
    return;
  }

  const validation = validateGroup(req.body);

  if (!validation.ok) {
    res.status(400).json({
      error: validation.error,
    });
    return;
  }

  const { name, class_code } = validation.value;

  const result = await pool.query(
    `INSERT INTO study_groups (name, class_code)
     VALUES ($1, $2)
     RETURNING id, name, class_code, created_at`,
    [name, class_code]
  );

  const group = result.rows[0];

  res
    .location(`/api/groups/${group.id}`)
    .status(201)
    .json(group);
});
