import "server-only";
import { asc, getDb, markets, media, photoCategories, projects } from "@sablecab/db";
import type { Catalog, CatalogMedia, CatalogProject } from "@sablecab/db/catalog";
import fallback from "@sablecab/db/catalog.json";

/** Com DATABASE_URL, lê do Postgres. Sem ele (dev ou preview), usa o catálogo gerado por `pnpm catalog`. */
export async function getCatalog(): Promise<Catalog> {
  const db = getDb();
  if (!db) return fallback as Catalog;

  const [ms, ps, md, cats] = await Promise.all([
    db.select().from(markets).orderBy(asc(markets.order)),
    db.select().from(projects).orderBy(asc(projects.order)),
    db.select().from(media).orderBy(asc(media.projectId), asc(media.order)),
    db.select().from(photoCategories).orderBy(asc(photoCategories.order)),
  ]);
  const marketSlug = new Map(ms.map((m) => [m.id, m.slug]));
  const byProject = new Map<number, CatalogMedia[]>();
  for (const m of md) {
    const list = byProject.get(m.projectId) ?? [];
    list.push({
      type: m.type, role: m.role, storageKey: m.storageKey, thumbKey: m.thumbKey,
      width: m.width, height: m.height, aspect: m.aspect, duration: m.duration, order: m.order,
      title: m.title, credit: m.credit, sizeBytes: m.sizeBytes,
    });
    byProject.set(m.projectId, list);
  }
  return {
    generatedAt: new Date().toISOString(),
    markets: ms.map(({ slug, name, intro, order }) => ({ slug, name, intro, order })),
    projects: ps.map<CatalogProject>((p) => ({
      slug: p.slug, market: p.marketId ? (marketSlug.get(p.marketId) ?? null) : null, name: p.name, kind: p.kind,
      coverKey: p.coverKey, coverPad: p.coverPad, vimeoId: p.vimeoId, featured: p.featured, chapter: p.chapter,
      status: p.status, summary: p.summary, links: p.links ? JSON.parse(p.links) : [], order: p.order,
      media: byProject.get(p.id) ?? [],
    })),
    photoCategories: cats.map(({ slug, name, description, order }) => ({ slug, name, description: description ?? "", order })),
  };
}

export async function getProject(slug: string) {
  const c = await getCatalog();
  return { catalog: c, project: c.projects.find((p) => p.slug === slug) ?? null };
}
