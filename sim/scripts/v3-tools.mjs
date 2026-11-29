// v3 (country race) helper CLI:
//   node scripts/v3-tools.mjs search 80 1   -> score seeds, win counts per country, race lengths
//   node scripts/v3-tools.mjs bake 12        -> write public/race-v3.json
//   node scripts/v3-tools.mjs verify 12      -> determinism check
import { writeFileSync, mkdirSync } from "node:fs";
import { simulateV3 } from "./race-v3.mjs";
import { hashBake, md5 } from "./node-hash.mjs";

const [cmd = "search", a = "60", b = "1"] = process.argv.slice(2);
if (cmd === "search") {
  const n = Number(a), start = Number(b), t0 = performance.now();
  const rows = [], wins = {};
  let ok = 0;
  for (let s = start; s < start + n; s++) {
    const r = await simulateV3({ seed: s, record: false });
    if (r.score.allFinished) ok++;
    const w = r.countries[r.finish[0]?.ball]?.id ?? "-";
    wins[w] = (wins[w] ?? 0) + 1;
    const video = r.score.lastSeconds === null ? null : +(2 + r.score.lastSeconds + 2).toFixed(1);
    const lenPenalty = video === null ? 50 : Math.abs(video - 120) / 2;
    rows.push({ seed: s, leadChanges: r.score.leadChanges, margin: r.score.marginFrames, winnerS: +(r.score.raceSeconds ?? 0).toFixed(1), videoS: video, nudges: r.nudges.length, winner: w, pick: +(r.score.total - 3 * r.nudges.length - lenPenalty).toFixed(1) });
  }
  rows.sort((x, y) => y.pick - x.pick);
  console.table(rows.slice(0, 10));
  console.log({ seeds: n, msPerSeed: Math.round((performance.now() - t0) / n), allFinishedPct: Math.round(100 * ok / n), wins });
} else if (cmd === "bake") {
  const seed = Number(a), t0 = performance.now();
  const bake = await simulateV3({ seed, digest: md5 });
  mkdirSync("public", { recursive: true });
  const json = JSON.stringify(bake);
  writeFileSync("public/race-v3.json", json);
  console.log({ seed, frames: bake.frameCount, bakeMs: Math.round(performance.now() - t0), bytes: json.length,
    finishOrder: bake.finish.map((f) => bake.countries[f.ball].id).join(" "), score: bake.score, sha256: hashBake(bake).slice(0, 16) });
} else if (cmd === "verify") {
  const seed = Number(a);
  const x = await simulateV3({ seed, digest: md5 }), y = await simulateV3({ seed, digest: md5 });
  console.log({ seed, identical: hashBake(x) === hashBake(y) && x.snapshotHash === y.snapshotHash });
}
