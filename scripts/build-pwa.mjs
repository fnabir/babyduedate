import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

async function listFiles(directory, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const relative = path.posix.join(prefix, entry.name);
    return entry.isDirectory()
      ? listFiles(path.join(directory, entry.name), relative)
      : [relative];
  }));
  return files.flat().sort();
}

const staticFiles = (await listFiles(".next/static"))
  .filter((file) => !file.endsWith(".map"))
  .map((file) => "/_next/static/" + file);
const publicFiles = (await listFiles("public"))
  .filter((file) => file !== "sw.js")
  .map((file) => "/" + file);
const urls = ["/", "/manifest.webmanifest", "/favicon.ico", ...staticFiles, ...publicFiles];
const template = await readFile("scripts/service-worker.js", "utf8");
const buildId = await readFile(".next/BUILD_ID", "utf8");
const version = createHash("sha256").update(buildId).update(template).update(JSON.stringify(urls)).digest("hex").slice(0, 16);
const worker = template
  .replace("__CACHE_NAME__", JSON.stringify("baby-due-date-" + version))
  .replace("__PRECACHE_URLS__", JSON.stringify(urls));
await writeFile("public/sw.js", worker);
console.log(`PWA worker generated with ${urls.length} precached resources.`);
