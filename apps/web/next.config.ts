import type { NextConfig } from "next";

// STATIC_EXPORT=1 gera um site estático em out/ (GitHub Pages). Sem ela, build normal (Vercel).
const exportMode = !!process.env.STATIC_EXPORT;
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const config: NextConfig = {
  transpilePackages: ["@sablecab/db"],
  poweredByHeader: false,
  ...(exportMode && { output: "export", basePath, trailingSlash: true, images: { unoptimized: true } }),
};

export default config;
