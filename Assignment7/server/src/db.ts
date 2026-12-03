import pg from "pg";
import { userInfo } from "node:os";

const { Pool } = pg;

const database = process.env.PGDATABASE?.trim();
const host = process.env.PGHOST?.trim();
const port = Number(process.env.PGPORT ?? "5432");

if (!database || !host) {
  throw new Error(
    "Database configuration is missing. Set PGDATABASE and PGHOST in server/.env."
  );
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PGPORT must be an integer between 1 and 65535.");
}

export const pool = new Pool({
  host,
  port,
  database,
  user: process.env.PGUSER || userInfo().username,
  password: process.env.PGPASSWORD,
  ssl: process.env.PGSSLMODE === "require" ? true : undefined,
  max: 10,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
});

pool.on("error", () => {
  console.error("An idle PostgreSQL connection encountered an error.");
});