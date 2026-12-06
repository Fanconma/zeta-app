import fs from "node:fs";
import path from "node:path";
import { isEmbeddedDb, pglite } from "./index";

let schemaPromise: Promise<void> | null = null;

const MIGRATION_FILE = "0000_numerous_malice.sql";

function migrationSql(): string {
  const candidates = [
    path.join(process.cwd(), "drizzle", MIGRATION_FILE),
    path.join(process.cwd(), "..", "drizzle", MIGRATION_FILE),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return fs.readFileSync(candidate, "utf8");
  }
  throw new Error(`Migration ${MIGRATION_FILE} not found. Run \`npx drizzle-kit generate\`.`);
}

/**
 * Only relevant for the embedded PGlite database: creates the tables generated
 * by drizzle-kit. A real Postgres deployment is expected to be migrated ahead
 * of time, so this is a no-op there.
 */
export async function ensureSchema(): Promise<void> {
  if (!isEmbeddedDb || !pglite) return;
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const sql = migrationSql()
        .split("--> statement-breakpoint")
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .join("\n");
      await pglite.exec(sql);
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}
