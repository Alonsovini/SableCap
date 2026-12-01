/** Grava data/catalog.json no Postgres (DATABASE_URL). Pode rodar de novo: atualiza o que já existe. */
import { config } from "dotenv";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { getDb } from "../src/client";
import { markets, media, photoCategories, projects } from "../src/schema";
import type { Catalog } from "../src/catalog-types";

const here = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(here, "../../../.env") });

async function main() {
  const db = getDb();
  if (!db) throw new Error("Defina DATABASE_URL no .env da raiz.");
  await migrate(db, { migrationsFolder: resolve(here, "../drizzle") });
  const catalog = JSON.parse(readFileSync(resolve(here, "../data/catalog.json"), "utf8")) as Catalog;

  const marketId = new Map<string, number>();
  for (const m of catalog.markets) {
    const [row] = await db
      .insert(markets)
      .values(m)
      .onConflictDoUpdate({ target: markets.slug, set: { name: m.name, intro: m.intro, order: m.order } })
      .returning({ id: markets.id });
    marketId.set(m.slug, row.id);
  }
  for (const p of catalog.projects) {
    const values = {
      slug: p.slug, marketId: p.market ? (marketId.get(p.market) ?? null) : null, name: p.name, kind: p.kind,
      coverKey: p.coverKey, coverPad: p.coverPad, vimeoId: p.vimeoId, featured: p.featured, chapter: p.chapter,
      status: p.status, summary: p.summary, links: JSON.stringify(p.links), order: p.order,
    };
    const [row] = await db
      .insert(projects)
      .values(values)
      .onConflictDoUpdate({ target: projects.slug, set: values })
      .returning({ id: projects.id });
    await db.delete(media).where(eq(media.projectId, row.id));
    if (p.media.length) await db.insert(media).values(p.media.map((m) => ({ ...m, projectId: row.id })));
  }
  for (const c of catalog.photoCategories) {
    await db
      .insert(photoCategories)
      .values(c)
      .onConflictDoUpdate({ target: photoCategories.slug, set: { name: c.name, description: c.description, order: c.order } });
  }
  console.log(`Seed: ${catalog.markets.length} mercados, ${catalog.projects.length} projetos.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
