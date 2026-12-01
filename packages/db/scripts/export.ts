/**
 * Exporta o conteúdo do banco (DATABASE_URL) para data/catalog.json.
 * Esse arquivo vai para o Git e é o que o site usa no deploy enquanto não houver DATABASE_URL na Vercel.
 *   pnpm db:export
 */
import { config } from "dotenv";
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { asc } from "drizzle-orm";
import { getDb } from "../src/client";
import { markets, media, photoCategories, projects } from "../src/schema";
import type { Catalog, CatalogMedia } from "../src/catalog-types";

const here = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(here, "../../../.env") });

async function main() {
  const db = getDb();
  if (!db) throw new Error("Defina DATABASE_URL no .env da raiz.");
  const [ms, ps, md, cats] = await Promise.all([
    db.select().from(markets).orderBy(asc(markets.order)),
    db.select().from(projects).orderBy(asc(projects.order)),
    db.select().from(media).orderBy(asc(media.projectId), asc(media.order), asc(media.id)),
    db.select().from(photoCategories).orderBy(asc(photoCategories.order)),
  ]);
  const slugOf = new Map(ms.map((m) => [m.id, m.slug]));
  const byProject = new Map<number, CatalogMedia[]>();
  for (const m of md) {
    const list = byProject.get(m.projectId) ?? [];
    list.push({
      type: m.type, role: m.role, storageKey: m.storageKey, thumbKey: m.thumbKey, width: m.width, height: m.height,
      aspect: m.aspect, duration: m.duration, title: m.title, credit: m.credit, sizeBytes: m.sizeBytes, order: m.order,
    });
    byProject.set(m.projectId, list);
  }
  const catalog: Catalog = {
    generatedAt: new Date().toISOString(),
    markets: ms.map(({ slug, name, intro, order }) => ({ slug, name, intro, order })),
    projects: ps.map((p) => ({
      slug: p.slug, market: p.marketId ? (slugOf.get(p.marketId) ?? null) : null, name: p.name, kind: p.kind,
      coverKey: p.coverKey, coverPad: p.coverPad, vimeoId: p.vimeoId, featured: p.featured, chapter: p.chapter,
      status: p.status, summary: p.summary, links: p.links ? JSON.parse(p.links) : [], order: p.order,
      media: byProject.get(p.id) ?? [],
    })),
    photoCategories: cats.map(({ slug, name, description, order }) => ({ slug, name, description: description ?? "", order })),
  };
  writeFileSync(resolve(here, "../data/catalog.json"), JSON.stringify(catalog, null, 2) + "\n");
  const films = md.filter((m) => m.role === "film" && !m.storageKey.startsWith("vimeo:")).length;
  console.log(`Exportado do banco: ${ps.length} projetos, ${md.length} mídias (${films} filmes próprios).`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
