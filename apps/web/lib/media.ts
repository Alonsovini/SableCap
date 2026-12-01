import type { CatalogMedia, CatalogProject, Kind } from "@sablecab/db/catalog";

/** Prefixo do site quando ele roda numa subpasta (GitHub Pages: /SableCap). Vazio na Vercel. */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
export const asset = (path: string) => `${BASE_PATH}${path}`;

const BASE = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || `${BASE_PATH}/media`).replace(/\/$/, "");

export const mediaUrl = (key: string) => `${BASE}/${key}`;

/** "9:16" -> "9 / 16" (CSS aspect-ratio). O formato vem sempre do dado, nunca é forçado. */
export function cssAspect(aspect: string | null | undefined, fallback = "4 / 5") {
  if (!aspect) return fallback;
  const [w, h] = aspect.split(":");
  return `${w} / ${h}`;
}

export function isPortrait(aspect: string | null | undefined) {
  if (!aspect) return false;
  const [w, h] = aspect.split(":").map(Number);
  return h > w;
}

export const find = (p: CatalogProject, role: CatalogMedia["role"]) => p.media.find((m) => m.role === role) ?? null;
export const photosOf = (p: CatalogProject) => p.media.filter((m) => m.role === "photo");

export const KIND_LABEL: Record<Kind, { title: string; tag: string }> = {
  photo: { title: "Projeto de fotos", tag: "Foto" },
  mix: { title: "Fotos e vídeo", tag: "Foto · Vídeo" },
  film: { title: "Projeto em vídeo", tag: "Vídeo" },
  live: { title: "Cobertura ao vivo", tag: "Live" },
};

/** Formato do cartão: o do preview, senão o da primeira foto. */
export function cardAspect(p: CatalogProject) {
  return find(p, "preview")?.aspect ?? photosOf(p)[0]?.aspect ?? "4:5";
}
