import express from "express";
import type { ErrorRequestHandler } from "express";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

import { pool } from "./db.js";
import { profilesRouter } from "./profiles.js";
import { createGroupsRouter } from "./groups.js";
import { createRequestsRouter } from "./requests.js";

export const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));

// API health check
app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT id, name, classes FROM profiles LIMIT 0");

    res.status(200).json({
      status: "ok",
      storage: "PostgreSQL"
    });
  } catch {
    res.status(503).json({
      error: "Database is unavailable or not initialized."
    });
  }
});

// Application API routes
app.use("/api/profiles", profilesRouter);
app.use("/api/groups", createGroupsRouter(pool));
app.use("/api/requests", createRequestsRouter(pool));

// Unknown API endpoints
app.use("/api", (_req, res) => {
  res.status(404).json({
    error: "API route not found."
  });
});

// Serve the compiled React frontend
const frontendPath = fileURLToPath(
  new URL("../../dist/", import.meta.url)
);

const indexPath = fileURLToPath(
  new URL("../../dist/index.html", import.meta.url)
);

if (existsSync(indexPath)) {
  app.use(express.static(frontendPath));

  // Support React Router navigation and page refreshes
  app.get("/{*path}", (_req, res) => {
    res.sendFile(indexPath);
  });
}

// General 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: "Route not found."
  });
});

// Error handling
const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next
) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const details =
    typeof error === "object" && error !== null
      ? (error as Record<string, unknown>)
      : {};

  if (details.type === "entity.parse.failed") {
    res.status(400).json({
      error: "Request body contains invalid JSON."
    });
    return;
  }

  if (details.type === "entity.too.large") {
    res.status(413).json({
      error: "Request body exceeds the 16 KB limit."
    });
    return;
  }

  if (
    details.type === "charset.unsupported" ||
    details.type === "encoding.unsupported"
  ) {
    res.status(415).json({
      error: "Unsupported request encoding."
    });
    return;
  }

  console.error("An API operation failed.");

  res.status(500).json({
    error: "Unable to complete the request."
  });
};

app.use(errorHandler);