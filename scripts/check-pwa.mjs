import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { Script } from "node:vm";

const require = createRequire(import.meta.url);
const source = await readFile("public/sw.js", "utf8");
new Script(source);
const urls = JSON.parse(source.match(/const PRECACHE_URLS = (.*);/)[1]);
const port = 3197;
const origin = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "--port", String(port), "--hostname", "127.0.0.1"], {
  stdio: ["ignore", "pipe", "pipe"],
});
let output = "";
server.stdout.on("data", (chunk) => { output += chunk; });
server.stderr.on("data", (chunk) => { output += chunk; });

try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error(output || "Next.js exited early");
    try {
      ready = (await fetch(origin)).ok;
      if (ready) break;
    } catch {
      // Wait for the production server to start.
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  if (!ready) throw new Error("Production server did not start: " + output);
  for (const url of [...urls, "/sw.js"]) {
    const response = await fetch(origin + url);
    if (!response.ok) throw new Error(`${url} returned ${response.status}`);
    await response.arrayBuffer();
  }
  console.log(`Verified worker syntax and ${urls.length} precache resources against the production server.`);
} finally {
  server.kill();
}
