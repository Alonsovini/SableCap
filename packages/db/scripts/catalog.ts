/**
 * Lê a pasta media/ do repositório, mede cada arquivo (ffprobe nos vídeos, image-size nas imagens),
 * consulta o oEmbed do Vimeo e grava data/catalog.json com width, height e aspect.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { imageSize } from "image-size";
import { aspectOf } from "../src/aspect";
import type { Catalog, CatalogMedia, CatalogProject } from "../src/catalog-types";
import { MARKETS, PHOTO_CATEGORIES, PROJECTS } from "./projects";
import { filmKeys } from "./films";
import { statSync } from "node:fs";

const here = dirname(fileURLToPath(import.meta.url));
const MEDIA_DIR = resolve(here, "../../../media");
const OUT = resolve(here, "../data/catalog.json");

function probeVideo(file: string) {
  const out = execFileSync("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height:stream_side_data=rotation:format=duration", "-of", "json", file,
  ]).toString();
  const j = JSON.parse(out);
  const s = j.streams?.[0] ?? {};
  let width = Number(s.width);
  let height = Number(s.height);
  const rot = Math.abs(Number(s.side_data_list?.[0]?.rotation ?? 0));
  if (rot === 90 || rot === 270) [width, height] = [height, width];
  return { width, height, duration: Number(j.format?.duration ?? 0) || null };
}

function probeImage(file: string) {
  const d = imageSize(readFileSync(file));
  return { width: d.width ?? null, height: d.height ?? null };
}

async function vimeoSize(id: string) {
  try {
    const r = await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(`https://vimeo.com/${id}`)}`);
    if (!r.ok) return null;
    const j = (await r.json()) as { width: number; height: number; duration?: number };
    return { width: j.width, height: j.height, duration: j.duration ?? null };
  } catch {
    return null;
  }
}

function image(key: string, role: CatalogMedia["role"], order: number, thumbKey?: string): CatalogMedia | null {
  const f = join(MEDIA_DIR, key);
  if (!existsSync(f)) return null;
  const { width, height } = probeImage(f);
  return {
    type: "image", role, storageKey: key,
    thumbKey: thumbKey && existsSync(join(MEDIA_DIR, thumbKey)) ? thumbKey : null,
    width, height, aspect: width && height ? aspectOf(width, height) : null, order,
  };
}

async function main() {
  const projects: CatalogProject[] = [];
  let order = 0;
  for (const p of PROJECTS) {
    const media: CatalogMedia[] = [];
    if (p.cover) {
      const ext = existsSync(join(MEDIA_DIR, `${p.cover}.webp`)) ? "webp" : "jpg";
      const c = image(`${p.cover}.${ext}`, "cover", 0);
      if (c) media.push(c);
    }
    if (p.preview) {
      const f = join(MEDIA_DIR, `${p.preview}.mp4`);
      if (existsSync(f)) {
        const v = probeVideo(f);
        media.push({
          type: "video", role: "preview", storageKey: `${p.preview}.mp4`,
          width: v.width, height: v.height, aspect: aspectOf(v.width, v.height), duration: v.duration, order: 0,
        });
        const poster = image(`${p.preview}.jpg`, "poster", 0);
        if (poster) media.push(poster);
      }
    }
    if (p.photos) {
      for (let i = 1; i <= 40; i++) {
        const ph = image(`${p.photos}-${i}.webp`, "photo", i, `${p.photos}-${i}-t.webp`);
        if (!ph) break;
        media.push(ph);
      }
    }
    // Filmes próprios (convertidos para a web em media/films/)
    filmKeys()
      .filter((f) => f.project === p.slug)
      .forEach((f, n) => {
        const file = join(MEDIA_DIR, f.key);
        if (!existsSync(file)) return;
        const v = probeVideo(file);
        media.push({
          type: "video", role: "film", storageKey: f.key, thumbKey: existsSync(join(MEDIA_DIR, f.poster)) ? f.poster : null,
          width: v.width, height: v.height, aspect: aspectOf(v.width, v.height), duration: v.duration,
          title: f.title, credit: f.credit, sizeBytes: statSync(file).size, order: n + 1,
        });
        console.log(`filme ${f.key}: ${v.width}x${v.height} (${aspectOf(v.width, v.height)}), ${Math.round(v.duration ?? 0)} s`);
      });
    if (p.vimeo) {
      const v = await vimeoSize(p.vimeo);
      media.push({
        type: "video", role: "film", storageKey: `vimeo:${p.vimeo}`,
        width: v?.width ?? null, height: v?.height ?? null,
        aspect: v ? aspectOf(v.width, v.height) : null, duration: v?.duration ?? null, order: 0,
      });
      console.log(`vimeo ${p.vimeo}: ${v ? `${v.width}x${v.height} (${aspectOf(v.width, v.height)})` : "sem resposta"}`);
    }
    projects.push({
      slug: p.slug, market: p.market, name: p.name, kind: p.kind, coverKey: p.cover ?? null, coverPad: p.coverPad ?? null,
      vimeoId: p.vimeo ?? null, featured: !!p.featured, chapter: !!p.chapter, status: p.status ?? null,
      summary: p.summary ?? null, links: p.links ?? [], order: order++, media,
    });
  }
  const catalog: Catalog = {
    generatedAt: new Date().toISOString(), markets: MARKETS, projects, photoCategories: PHOTO_CATEGORIES,
  };
  writeFileSync(OUT, JSON.stringify(catalog, null, 2) + "\n");
  for (const p of projects) {
    const prev = p.media.find((m) => m.role === "preview");
    console.log(
      `${p.slug.padEnd(12)} preview ${prev ? `${prev.width}x${prev.height} ${prev.aspect}` : "-"}  fotos ${p.media.filter((m) => m.role === "photo").length}`,
    );
  }
  console.log(`Gravado em ${OUT}`);
}

main();
