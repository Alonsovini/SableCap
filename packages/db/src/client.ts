import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let cached: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb(url = process.env.DATABASE_URL) {
  if (!url) return null;
  if (!cached) cached = drizzle(postgres(url, { prepare: false, max: 5 }), { schema });
  return cached;
}
