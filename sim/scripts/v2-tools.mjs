// v2 helper CLI:
//   node scripts/v2-tools.mjs search 100 1   -> score seeds, show win share per ball type
//   node scripts/v2-tools.mjs bake 12        -> write public/race-v2.json
//   node scripts/v2-tools.mjs verify 12      -> determinism check (two runs)
import { writeFileSync, mkdirSync } from "node:fs";
import { simulateV2 } from "./race-v2.mjs";
import { hashBake, md5 } from "./node-hash.mjs";

const [cmd = "search", a = "60", b = "1"] = process.argv.slice(2);

if (cmd === "search") {
  const n = Number(a), start = Number(b);
  const t0 = performance.now();
  const rows = [];
  const wins = {};
  let stuck = 0;
  for (let s = start; s < start + n; s++) {
    const r = await simulateV2({ seed: s, record: false });
    if (!r.score.allFinished) stuck++;
    const w = r.balls[r.finish[0]?.ball]?.name ?? "-";
    wins[w] = (wins[w] ?? 0) + 1;
    rows.push({ seed: s, ...r.score, winner: w, second: r.balls[r.finish[1]?.ball]?.name ?? "-" });
  }
  rows.sort((x, y) => y.total - x.total);
  console.table(rows.slice(0, 12));
  console.log({ seeds: n, msPerSeed: Math.round((performance.now() - t0) / n), allFinishedPct: Math.round(100 * (n - stuck) / n), winsByType: wins });
} else if (cmd === "bake") {
  const seed = Number(a);
  const t0 = performance.now();
  const bake = await simulateV2({ seed, digest: md5 });
  mkdirSync("public", { recursive: true });
  const json = JSON.stringify(bake);
  writeFileSync("public/race-v2.json", json);
  console.log({ seed, frames: bake.frameCount, seconds: bake.frameCount / bake.fps, bakeMs: Math.round(performance.now() - t0), bytes: json.length,
    finishOrder: bake.finish.map((f) => bake.balls[f.ball].name), score: bake.score, sha256: hashBake(bake).slice(0, 16) });
} else if (cmd === "verify") {
  const seed = Number(a);
  const x = await simulateV2({ seed, digest: md5 }), y = await simulateV2({ seed, digest: md5 });
  const hx = hashBake(x), hy = hashBake(y);
  console.log({ seed, a: hx.slice(0, 16), b: hy.slice(0, 16), identical: hx === hy && x.snapshotHash === y.snapshotHash });
  process.exit(hx === hy ? 0 : 1);
}
