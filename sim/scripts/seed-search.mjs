// Usage: node scripts/seed-search.mjs [count] [startSeed]
// Scores N seeds for drama (lead changes, photo finish, late lead change) without recording frames.
import { simulate } from "./sim-core.mjs";

const count = Number(process.argv[2] ?? 50);
const start = Number(process.argv[3] ?? 1);
const t0 = performance.now();
const rows = [];
for (let s = start; s < start + count; s++) {
  const r = await simulate({ seed: s, record: false });
  rows.push({ seed: s, ...r.score, winner: r.balls[r.finish[0]?.ball]?.name ?? "-" });
}
const ms = performance.now() - t0;
rows.sort((a, b) => b.total - a.total);
console.table(rows.slice(0, 10));
const winners = {};
for (const r of rows) winners[r.winner] = (winners[r.winner] ?? 0) + 1;
console.log({ seedsScored: count, totalMs: Math.round(ms), msPerSeed: Math.round(ms / count), winnerDistribution: winners });
