import pg from "pg";
import { userInfo } from "node:os";

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL?.trim();

function getDatabaseConfig(): pg.PoolConfig {
  // Cloud database configuration
  if (connectionString) {
    return {
      connectionString,
      max: 10,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000
    };
  }

  // Local database configuration
  const database = process.env.PGDATABASE?.trim();
  const host = process.env.PGHOST?.trim();
  const port = Number(process.env.PGPORT ?? "5432");

  if (!database || !host) {
    throw new Error(
      "Database configuration is missing. Set DATABASE_URL or local PostgreSQL environment variables."
    );
  }

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(
      "PGPORT must be an integer between 1 and 65535."
    );
  }

  return {
    host,
    port,
    database,
    user: process.env.PGUSER || userInfo().username,
    password: process.env.PGPASSWORD,
    max: 10,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000
  };
}

export const pool = new Pool(getDatabaseConfig());

pool.on("error", () => {
  console.error(
    "An idle PostgreSQL connection encountered an error."
  );
});