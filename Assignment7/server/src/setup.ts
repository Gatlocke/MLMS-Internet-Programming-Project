import { readFile } from "node:fs/promises";
import { pool } from "./db.js";

try {
  const schemaFile = new URL("../db/schema.sql", import.meta.url);
  const schema = await readFile(schemaFile, "utf8");

  await pool.query(schema);

  console.log(
    "Database setup completed. The profiles table is ready; existing profiles were preserved."
  );
} catch (error: unknown) {
  console.error(
    "Database setup failed. Check that PostgreSQL is running, server/.env is correct, and db/schema.sql exists."
  );

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    console.error(`Error code: ${error.code}`);
  }

  process.exitCode = 1;
} finally {
  await pool.end();
}