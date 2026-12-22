import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@/db/schema";

type Database = NodePgDatabase<typeof schema>;

const globalForDatabase = globalThis as unknown as {
  lynkPool?: Pool;
  lynkDatabase?: Database;
  lynkDatabaseUrl?: string;
};

function getDatabaseUrl(): string {
  const connectionString = process.env.DATABASE_URL?.trim();

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add your PostgreSQL connection string to .env or .env.local.",
    );
  }

  return connectionString;
}

function createPool(connectionString: string): Pool {
  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

  pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL pool error:", error);
  });

  return pool;
}

function closePool(pool: Pool) {
  pool.end().catch((error) => {
    console.error("Failed to close previous PostgreSQL pool:", error);
  });
}

export function getDb(): Database {
  const connectionString = getDatabaseUrl();

  if (
    globalForDatabase.lynkDatabase &&
    globalForDatabase.lynkPool &&
    globalForDatabase.lynkDatabaseUrl === connectionString
  ) {
    return globalForDatabase.lynkDatabase;
  }

  const previousPool = globalForDatabase.lynkPool;
  const pool = createPool(connectionString);

  globalForDatabase.lynkPool = pool;
  globalForDatabase.lynkDatabaseUrl = connectionString;
  globalForDatabase.lynkDatabase = drizzle(pool, { schema });

  if (previousPool) {
    closePool(previousPool);
  }

  return globalForDatabase.lynkDatabase;
}

export function getPool(): Pool {
  getDb();
  return globalForDatabase.lynkPool as Pool;
}
