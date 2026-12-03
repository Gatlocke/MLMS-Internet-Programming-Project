import { Router } from "express";
import type { Pool } from "pg";

type GroupRow = { id: number; name: string; class_code: string };

const toGroup = (row: GroupRow) => ({
  id: row.id,
  name: row.name,
  classCode: row.class_code,
});

export function createGroupsRouter(pool: Pool) {
  const router = Router();

  router.get("/", async (_req, res) => {
    try {
      const result = await pool.query<GroupRow>(
        "SELECT id, name, class_code FROM study_groups ORDER BY id DESC"
      );
      res.json(result.rows.map(toGroup));
    } catch {
      res.status(500).json({ error: "Could not load study groups." });
    }
  });

  router.post("/", async (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const classCode =
      typeof req.body?.classCode === "string" ? req.body.classCode.trim() : "";

    if (!name || !classCode) {
      res.status(400).json({ error: "Group name and class code are required." });
      return;
    }
    if (name.length > 100 || classCode.length > 20) {
      res.status(400).json({ error: "Group name or class code is too long." });
      return;
    }

    try {
      const result = await pool.query<GroupRow>(
        "INSERT INTO study_groups (name, class_code) VALUES ($1, $2) RETURNING id, name, class_code",
        [name, classCode]
      );
      res.status(201).json(toGroup(result.rows[0]));
    } catch {
      res.status(500).json({ error: "Could not save the study group." });
    }
  });

  return router;
}