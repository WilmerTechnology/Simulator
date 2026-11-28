// Usage: node scripts/bake.mjs [seed] [preset]
// Writes public/race.json (consumed by the Remotion composition).
import { writeFileSync, mkdirSync } from "node:fs";
import { simulate } from "./sim-core.mjs";
import { hashBake, md5 } from "./node-hash.mjs";

const seed = Number(process.argv[2] ?? 42);
const preset = process.argv[3] ?? "arcade";
const t0 = performance.now();
const bake = await simulate({ seed, preset, record: true, digest: md5 });
const ms = performance.now() - t0;
mkdirSync("public", { recursive: true });
const json = JSON.stringify(bake);
writeFileSync("public/race.json", json);
console.log(JSON.stringify({
  seed, preset, frames: bake.frameCount, seconds: bake.frameCount / bake.fps,
  bakeMs: Math.round(ms), bytes: json.length, events: bake.contactEvents.length,
  finishOrder: bake.finish.map((f) => bake.balls[f.ball].name), score: bake.score,
  sha256: hashBake(bake), snapshotMd5: bake.snapshotHash,
}, null, 1));
