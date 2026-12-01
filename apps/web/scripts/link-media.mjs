// Em dev, liga apps/web/public/media à pasta media/ da raiz (junção no Windows, link no Mac/Linux).
import { existsSync, symlinkSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(here, "../../../media");
const link = resolve(here, "../public/media");
if (!existsSync(link)) {
  symlinkSync(target, link, process.platform === "win32" ? "junction" : "dir");
  console.log("public/media ligado a media/");
}
