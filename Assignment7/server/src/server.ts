import { createServer } from "node:http";
import { app } from "./app.js";
import { pool } from "./db.js";

const port = Number(process.env.PORT ?? "3001");

const host =
  process.env.HOST ??
  (process.env.NODE_ENV === "production"
    ? "0.0.0.0"
    : "127.0.0.1");

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

try {
  await pool.query("SELECT id, name, classes FROM profiles LIMIT 0");

  const server = createServer(app);

  server.requestTimeout = 15000;
  server.headersTimeout = 10000;

  server.on("error", async (error: NodeJS.ErrnoException) => {
    console.error(
      error.code === "EADDRINUSE"
        ? `Port ${port} is already in use.`
        : "The API server encountered an error."
    );

    process.exitCode = 1;
    await pool.end();
  });

  server.listen(port, host, () => {
    console.log(`Study Group Finder: http://${host}:${port}`);
    console.log("Storage: PostgreSQL. Saved profiles survive API restarts.");
    console.log(
      `Environment: ${process.env.NODE_ENV ?? "development"}`
    );
    console.log("Authentication is not implemented yet.");
  });

  let stopping = false;

  function shutdown() {
    if (stopping) return;
    stopping = true;

    console.log("Stopping the API...");

    const timeout = setTimeout(() => process.exit(1), 10000);
    timeout.unref();

    server.close(async () => {
      try {
        await pool.end();
      } catch {
        process.exitCode = 1;
      } finally {
        clearTimeout(timeout);
      }
    });
  }

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
} catch {
  console.error(
    "API startup failed. Check database configuration and run npm run db:setup."
  );

  process.exitCode = 1;
  await pool.end();
}