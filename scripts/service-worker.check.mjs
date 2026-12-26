import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";

const template = await readFile(new URL("./service-worker.js", import.meta.url), "utf8");

function createWorker() {
  const listeners = {};
  const stored = new Map();
  const cache = {
    addAll: async (requests) => {
      for (const request of requests) stored.set(request.url, `cached:${request.url}`);
    },
    match: async (url) => stored.get(new URL(url, "https://example.test").href),
  };
  const self = {
    location: { origin: "https://example.test" },
    clients: { claim: async () => {} },
    addEventListener: (name, callback) => { listeners[name] = callback; },
  };
  const caches = { open: async () => cache, keys: async () => [], delete: async () => true };
  class WorkerRequest {
    constructor(url) { this.url = new URL(url, self.location.origin).href; }
  }
  const source = template
    .replace("__CACHE_NAME__", JSON.stringify("baby-due-date-test"))
    .replace("__PRECACHE_URLS__", JSON.stringify(["/", "/_next/static/app.js", "/icons/carrot.png"]));
  runInNewContext(source, {
    self, caches, Request: WorkerRequest, URL,
    fetch: async () => { throw new Error("Offline"); },
  });
  return { listeners };
}

test("installs the shell and serves the shell and assets offline", async () => {
  const { listeners } = createWorker();
  let install;
  listeners.install({ waitUntil: (promise) => { install = promise; } });
  await install;

  async function fetchOffline(path, mode = "cors") {
    let response;
    listeners.fetch({
      request: { url: "https://example.test" + path, method: "GET", mode },
      respondWith: (promise) => { response = promise; },
    });
    return response;
  }

  assert.equal(await fetchOffline("/", "navigate"), "cached:https://example.test/");
  assert.equal(await fetchOffline("/_next/static/app.js"), "cached:https://example.test/_next/static/app.js");
  assert.equal(await fetchOffline("/_next/image?url=%2Ficons%2Fcarrot.png&w=128&q=75"), "cached:https://example.test/icons/carrot.png");
  assert.equal(await fetchOffline("/other"), undefined);
});
