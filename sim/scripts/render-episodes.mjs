// Render every baked episode (or the ones given) to out/episodes/<id>.mp4.
// Works on Windows PowerShell, macOS and Linux:
//   node scripts/render-episodes.mjs                 -> all episodes in public/episodes
//   node scripts/render-episodes.mjs E01 E04         -> only these
//   node scripts/render-episodes.mjs --gl=swangle    -> no GPU
import { readdirSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const gl = args.find((a) => a.startsWith("--gl=")) ?? "--gl=angle";
const extra = args.filter((a) => a.startsWith("--") && !a.startsWith("--gl="));
let ids = args.filter((a) => !a.startsWith("--"));
if (!ids.length) ids = readdirSync("public/episodes").filter((f) => f.endsWith(".json")).map((f) => f.replace(".json", "")).sort();
mkdirSync("out/episodes", { recursive: true });
for (const id of ids) {
  const out = `out/episodes/${id}.mp4`;
  if (existsSync(out)) { console.log(`skip ${id} (exists)`); continue; }
  console.log(`\n=== rendering ${id} ===`);
  const t0 = Date.now();
  // props via a JSON file: avoids shell quoting problems on Windows
  const propsFile = `out/episodes/${id}.props.json`;
  writeFileSync(propsFile, JSON.stringify({ episode: id }));
  const r = spawnSync("npx", ["remotion", "render", "src/index.ts", "Episode", out, `--props=${propsFile}`, gl, "--crf=22", ...extra], { stdio: "inherit", shell: true });
  console.log(`${id}: exit ${r.status}, ${Math.round((Date.now() - t0) / 1000)} s`);
}
