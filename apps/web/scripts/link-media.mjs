// Coloca a pasta media/ da raiz dentro de apps/web/public/media, para o Next servir em /media.
// Em dev (Windows/Mac): junção/link, sem duplicar arquivos.
// No build da Vercel (ou com --copy): cópia de verdade, porque o deploy precisa dos arquivos dentro de public/.
// Se NEXT_PUBLIC_MEDIA_BASE_URL apontar para um bucket, não faz nada: a mídia vem de lá.
import { cpSync, existsSync, lstatSync, rmSync, symlinkSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(here, "../../../media");
const dest = resolve(here, "../public/media");
const copy = process.argv.includes("--copy") || !!process.env.VERCEL || !!process.env.CI;

if (/^https?:/.test(process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "")) {
  console.log("Mídia vem de NEXT_PUBLIC_MEDIA_BASE_URL; public/media não é necessário.");
} else if (copy) {
  if (existsSync(dest) && lstatSync(dest).isSymbolicLink()) rmSync(dest);
  cpSync(target, dest, { recursive: true, filter: (f) => !f.endsWith(".part.mp4") });
  console.log("media/ copiada para public/media");
} else if (!existsSync(dest)) {
  symlinkSync(target, dest, process.platform === "win32" ? "junction" : "dir");
  console.log("public/media ligado a media/");
}
