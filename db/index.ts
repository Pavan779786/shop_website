import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

/**
 * Local development uses a SQLite file (file:./data/local.db).
 * Production on Netlify uses Turso (libsql://... + TURSO_AUTH_TOKEN).
 */
export function databaseUrl(): string {
  return process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./data/local.db";
}

export function authToken(): string | undefined {
  return process.env.TURSO_AUTH_TOKEN || undefined;
}

function makeClient(): Client {
  return createClient({ url: databaseUrl(), authToken: authToken() });
}

const globalForDb = globalThis as unknown as {
  __ydfClient?: Client;
  __ydfDb?: LibSQLDatabase<typeof schema>;
};

export const client: Client = globalForDb.__ydfClient ?? makeClient();

export const db: LibSQLDatabase<typeof schema> =
  globalForDb.__ydfDb ?? drizzle(client, { schema });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__ydfClient = client;
  globalForDb.__ydfDb = db;
}
