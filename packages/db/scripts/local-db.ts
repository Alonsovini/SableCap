/**
 * Postgres local para desenvolvimento (servidor oficial do Postgres, via embedded-postgres).
 * Dados em packages/db/.pgdata. Fica rodando até você fechar (Ctrl+C).
 *   pnpm db:local
 * URL: postgres://postgres:sablecab@localhost:5433/sablecab  (coloque em DATABASE_URL no .env)
 * Em produção, troque DATABASE_URL pelo Postgres gerenciado (Neon ou Supabase); o schema é o mesmo.
 */
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = resolve(here, "../.pgdata");
const port = Number(process.env.LOCAL_PG_PORT ?? 5433);

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: "postgres",
  password: "sablecab",
  port,
  persistent: true,
  onLog: () => {},
});

async function main() {
  if (!existsSync(resolve(dataDir, "PG_VERSION"))) await pg.initialise();
  await pg.start();
  try {
    await pg.createDatabase("sablecab");
  } catch {
    /* já existe */
  }
  console.log(`Postgres local pronto: postgres://postgres:sablecab@localhost:${port}/sablecab`);
  const stop = async () => {
    await pg.stop();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
  setInterval(() => {}, 1 << 30);
}

main().catch(async (e) => {
  console.error(e);
  await pg.stop().catch(() => {});
  process.exit(1);
});
