import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const pages = readdirSync("dist", { recursive: true }).filter(file => file.endsWith(".html"));
if (!pages.length) throw Error("Build the site first");
const assets = new Set();
for (const file of pages) {
  const html = readFileSync(join("dist", file), "utf8");
  for (const [, path] of html.matchAll(/(?:src|data-photo)="(\/(?!\/)[^"?#]+)/g)) {
    assets.add(decodeURIComponent(path));
  }
}
for (const path of assets) {
  if (!existsSync(join("dist", path))) throw Error("Missing asset " + path);
}
console.log(pages.length, "pages,", assets.size, "local resources checked");
