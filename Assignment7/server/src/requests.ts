import { Router } from "express";
import type { Pool } from "pg";

type RequestRow = {
  id: number;
  from_profile_id: number;
  to_profile_id: number;
  status: string;
  from_name: string;
  to_name: string;
};

const toRequest = (row: RequestRow) => ({
  id: row.id,
  fromProfileId: row.from_profile_id,
  toProfileId: row.to_profile_id,
  fromName: row.from_name,
  toName: row.to_name,
  status: row.status,
});

const SELECT_REQUEST = `
  SELECT r.id, r.from_profile_id, r.to_profile_id, r.status,
         f.name AS from_name, t.name AS to_name
  FROM study_requests r
  JOIN profiles f ON f.id = r.from_profile_id
  JOIN profiles t ON t.id = r.to_profile_id
`;

function parseId(value: unknown): number | null {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  return typeof n === "number" && Number.isInteger(n) && n > 0 ? n : null;
}

export function createRequestsRouter(pool: Pool) {
  const router = Router();

  // All requests sent or received by one profile
  router.get("/", async (req, res) => {
    const profileId = parseId(req.query.profileId);
    if (profileId === null) {
      res.status(400).json({ error: "A valid profileId is required." });
      return;
    }
    try {
      const result = await pool.query<RequestRow>(
        `${SELECT_REQUEST}
         WHERE r.from_profile_id = $1 OR r.to_profile_id = $1
         ORDER BY r.id DESC`,
        [profileId]
      );
      res.json(result.rows.map(toRequest));
    } catch {
      res.status(500).json({ error: "Could not load study requests." });
    }
  });

  // Send a request
  router.post("/", async (req, res) => {
    const fromId = parseId(req.body?.fromProfileId);
    const toId = parseId(req.body?.toProfileId);
    if (fromId === null || toId === null) {
      res.status(400).json({ error: "fromProfileId and toProfileId must be valid profile ids." });
      return;
    }
    if (fromId === toId) {
      res.status(400).json({ error: "You cannot send a request to yourself." });
      return;
    }
    try {
      const inserted = await pool.query<{ id: number }>(
        "INSERT INTO study_requests (from_profile_id, to_profile_id) VALUES ($1, $2) RETURNING id",
        [fromId, toId]
      );
      const result = await pool.query<RequestRow>(
        `${SELECT_REQUEST} WHERE r.id = $1`,
        [inserted.rows[0].id]
      );
      res.status(201).json(toRequest(result.rows[0]));
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "23505") {
        res.status(409).json({ error: "You already sent a request to this student." });
      } else if (code === "23503") {
        res.status(404).json({ error: "That profile does not exist." });
      } else {
        res.status(500).json({ error: "Could not save the study request." });
      }
    }
  });

  // Accept or decline a request addressed to the given profile
  router.patch("/:id", async (req, res) => {
    const id = parseId(req.params.id);
    const profileId = parseId(req.body?.profileId);
    const status = req.body?.status;
    if (
      id === null ||
      profileId === null ||
      (status !== "accepted" && status !== "declined")
    ) {
      res.status(400).json({
        error: "A valid request id, profileId, and status (accepted or declined) are required.",
      });
      return;
    }
    try {
      const result = await pool.query(
        `UPDATE study_requests SET status = $1
         WHERE id = $2 AND to_profile_id = $3 AND status = 'pending'
         RETURNING id`,
        [status, id, profileId]
      );
      if (result.rowCount === 0) {
        res.status(404).json({ error: "No pending request found for this profile." });
        return;
      }
      const updated = await pool.query<RequestRow>(
        `${SELECT_REQUEST} WHERE r.id = $1`,
        [id]
      );
      res.json(toRequest(updated.rows[0]));
    } catch {
      res.status(500).json({ error: "Could not update the study request." });
    }
  });

  return router;
}