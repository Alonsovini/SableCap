import type { NextConfig } from "next";
import { cpSync, existsSync, lstatSync, rmSync, statSync } from "node:fs";
import { relative, resolve } from "node:path";

// STATIC_EXPORT=1 gera um site estático em out/ (GitHub Pages). Sem ela, build normal (Vercel).
const exportMode = !!process.env.STATIC_EXPORT;
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

// No build da Vercel/CI/Pages, copia media/ (raiz do repo) para public/media, qualquer que seja o comando de build.
// Se a mídia vier de um bucket (NEXT_PUBLIC_MEDIA_BASE_URL com http), não copia nada.
if ((process.env.VERCEL || process.env.CI || exportMode) && !/^https?:/.test(process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "")) {
  const src = resolve(process.cwd(), "../../media");
  const dest = resolve(process.cwd(), "public/media");
  if (!existsSync(src)) {
    throw new Error(
      `Pasta de mídia não encontrada em ${src}. Na Vercel, ative "Include files outside the root directory" em Settings > Build.`,
    );
  }
  if (existsSync(dest) && lstatSync(dest).isSymbolicLink()) rmSync(dest);
  // Copia só o que falta ou mudou de tamanho: uma cópia antiga não esconde vídeos novos
  cpSync(src, dest, {
    recursive: true,
    filter: (f) => {
      if (f.endsWith(".part.mp4")) return false;
      const to = resolve(dest, relative(src, f));
      return !existsSync(to) || statSync(f).isDirectory() || statSync(to).size !== statSync(f).size;
    },
  });
}

const config: NextConfig = {
  transpilePackages: ["@sablecab/db"],
  poweredByHeader: false,
  ...(exportMode && { output: "export", basePath, trailingSlash: true, images: { unoptimized: true } }),
};

export default config;
