import { drizzle } from "drizzle-orm/node-postgres";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

/**
 * The app normally talks to a real Postgres instance configured through
 * DATABASE_URL. When that is absent (local preview, sandbox, fresh clone) we
 * fall back to an embedded WASM Postgres (PGlite) so the demo world is always
 * playable instead of crashing on boot.
 */
export const isEmbeddedDb = !databaseUrl;

type Database = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as typeof globalThis & {
  __zetaPool?: Pool;
  __zetaPglite?: PGlite;
  __zetaDb?: Database;
};

function createDatabase(): {
  db: Database;
  pool?: Pool;
  pglite?: PGlite;
} {
  if (databaseUrl) {
    const pool =
      globalForDb.__zetaPool ??
      new Pool({
        connectionString: databaseUrl,
      });
    globalForDb.__zetaPool = pool;
    return { db: drizzle(pool, { schema }), pool };
  }

  const pglite = globalForDb.__zetaPglite ?? new PGlite();
  globalForDb.__zetaPglite = pglite;
  const pgliteDb = drizzlePglite(pglite, { schema }) as unknown as Database;
  return { db: pgliteDb, pglite };
}

const created = globalForDb.__zetaDb ? { db: globalForDb.__zetaDb } : createDatabase();
globalForDb.__zetaDb = created.db;

export const db = created.db;
export const pool = created.pool;
export const pglite = created.pglite;
