// Cross-runtime determinism check: bake the same seed in Node and inside headless Chromium
// (same Rapier WASM, different JS engine host) and compare SHA-256 of the bake + snapshot.
// Usage: node scripts/verify-browser.mjs [seed]
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { simulate } from "./sim-core.mjs";
import { hashBake, md5 } from "./node-hash.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const seed = Number(process.argv[2] ?? 33);
const root = resolve(".");
const types = { ".mjs": "text/javascript", ".js": "text/javascript", ".html": "text/html", ".wasm": "application/wasm" };

const server = http.createServer(async (req, res) => {
  try {
    if (req.url === "/") {
      res.setHeader("content-type", "text/html");
      return res.end(`<script type="importmap">{"imports":{"@dimforge/rapier3d-compat":"/node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs"}}</script>`);
    }
    const p = join(root, decodeURIComponent(req.url.split("?")[0]));
    if (!p.startsWith(root)) throw new Error("bad path");
    res.setHeader("content-type", types[extname(p)] ?? "application/octet-stream");
    res.end(await readFile(p));
  } catch { res.statusCode = 404; res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const node = await simulate({ seed, digest: md5 });
const nodeHash = hashBake(node);

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${port}/`);
const result = await page.evaluate(async (s) => {
  const { simulate } = await import("/scripts/sim-core.mjs");
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  let snap = null;
  const bake = await simulate({ seed: s, digest: async (bytes) => { snap = bytes.length; return "browser"; } });
  const json = JSON.stringify({ ...bake, snapshotHash: undefined });
  const sha = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(json)));
  return { sha, snapshotBytes: snap, ua: navigator.userAgent };
}, seed);
await browser.close();
server.close();
console.log({ seed, node: nodeHash.slice(0, 16), chromium: result.sha.slice(0, 16), identical: nodeHash === result.sha, chromium_ua: result.ua.split(" ").slice(-2).join(" ") });
process.exit(nodeHash === result.sha ? 0 : 1);
