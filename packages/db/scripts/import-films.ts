/**
 * Converte os filmes da pasta de origem para a web: H.264 + AAC, lado menor 1080 px, até 30 fps, faststart.
 * Mantém o formato (9:16 continua 9:16). Gera também um poster .jpg. Pula o que já foi convertido.
 *   pnpm films:import "C:\Users\...\Trabalhos Alonso"
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, renameSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { filmKeys } from "./films";

const here = dirname(fileURLToPath(import.meta.url));
const MEDIA_DIR = resolve(here, "../../../media");
const src = process.argv[2];
if (!src || !existsSync(src)) {
  console.error("Uso: pnpm films:import <pasta com os vídeos>");
  process.exit(1);
}
mkdirSync(join(MEDIA_DIR, "films"), { recursive: true });

/** Acha o arquivo mesmo se o nome estiver em outra forma Unicode (ç composto ou decomposto). */
function findFile(base: string, rel: string) {
  const direct = join(base, rel);
  if (existsSync(direct)) return direct;
  let dir = base;
  for (const part of rel.split("/")) {
    const hit = readdirSync(dir).find((n) => n.normalize("NFC") === part.normalize("NFC"));
    if (!hit) return direct;
    dir = join(dir, hit);
  }
  return dir;
}

const list = filmKeys();
let i = 0;
for (const f of list) {
  i++;
  const input = findFile(src, f.source);
  const out = join(MEDIA_DIR, f.key);
  const poster = join(MEDIA_DIR, f.poster);
  if (!existsSync(input)) {
    console.warn(`[${i}/${list.length}] não encontrado: ${f.source}`);
    continue;
  }
  if (!existsSync(out)) {
    console.log(`[${i}/${list.length}] convertendo ${f.source} -> ${f.key}`);
    const tmp = `${out}.part.mp4`;
    const r = spawnSync(
      "ffmpeg",
      [
        "-hide_banner", "-loglevel", "error", "-y", "-i", input,
        "-vf", "scale='if(gt(iw,ih),-2,1080)':'if(gt(iw,ih),1080,-2)':flags=lanczos,format=yuv420p",
        "-fpsmax", "30",
        "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-profile:v", "high",
        "-c:a", "aac", "-b:a", "160k", "-ac", "2",
        "-movflags", "+faststart", tmp,
      ],
      { stdio: "inherit" },
    );
    if (r.status !== 0) {
      console.error(`falhou: ${f.source}`);
      continue;
    }
    renameSync(tmp, out);
    console.log(`   ok, ${(statSync(out).size / 1e6).toFixed(1)} MB`);
  }
  if (!existsSync(poster)) {
    spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", "2", "-i", out, "-frames:v", "1", "-q:v", "3", poster]);
  }
}
console.log("Conversão concluída. Agora rode: pnpm catalog && pnpm db:seed");
