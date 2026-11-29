// Episode factory for country races.
//   node scripts/episodes.mjs list
//   node scripts/episodes.mjs make E01 [seedsToTry=30]   -> public/episodes/E01.json
// Each episode differs in countries, course recipe, colour theme and length (originality rule).
import { writeFileSync, mkdirSync } from "node:fs";
import { simulateV3 } from "./race-v3.mjs";
import { hashBake, md5 } from "./node-hash.mjs";

const C = (ids) => ids.split(" ").map((id) => ({ id }));
export const EPISODES = {
  E01: { title: "Europe Cup", countries: C("DE FR IT NL BE AT HU RO PL UA IE SE"), middle: ["spinners", "densePegs", "funnel", "sweepers", "slalom"], theme: "alpine", target: 120 },
  E02: { title: "Nordic Derby", countries: C("DK NO SE FI IS EE LV LT"), middle: ["slalom", "bumperField", "funnel", "openPegs"], theme: "snow", target: 90 },
  E03: { title: "Africa Rally", countries: C("NG ML GN CI GA SL BW MU"), middle: ["bumperField", "sweepers", "densePegs", "funnel"], theme: "savanna", target: 120 },
  E04: { title: "World Mix", countries: C("US GB ID JP IN TR GR CH CO TH VN BD"), middle: ["funnel", "spinners", "slalom", "bumperField", "sweepers", "densePegs"], theme: "sunset", target: 120 },
  E05: { title: "Quick Dash", countries: C("ID JP US GB DE FR IT NL SE IE PL UA"), middle: ["sweepers", "slalom", "funnel"], theme: "meadow", target: 60 },
  E06: { title: "Tricolour Cup", countries: C("FR IT IE BE RO ML GN CI NG DE NL HU"), middle: ["spinners", "bumperField", "openPegs", "funnel"], theme: "slate", target: 90 },
  E07: { title: "Asia & Beyond", countries: C("ID JP TH VN BD IN TR GR CH CO US GB"), middle: ["densePegs", "slalom", "sweepers", "funnel", "bumperField"], theme: "meadow", target: 120 },
  E09: { title: "Island Nations", countries: C("ID JP GB IE IS MU"), middle: ["bumperField", "slalom", "spinners"], theme: "sunset", target: 90 },
  E10: { title: "Red & White Derby", countries: C("ID PL AT JP CH DK LV TR"), middle: ["funnel", "densePegs", "sweepers"], theme: "slate", target: 120 },
  E11: { title: "Stripes Showdown", countries: C("DE NL HU BG EE LT GA SL CO TH UA MU"), middle: ["spinners", "slalom", "bumperField", "densePegs", "funnel"], theme: "savanna", target: 120 },
  E12: { title: "Quick Dash II", countries: C("DK NO SE FI IS EE LV LT PL DE"), middle: ["bumperField", "funnel", "spinners"], theme: "snow", target: 60 },
  E13: { title: "Crosses Cup", countries: C("DK NO SE FI IS CH GB GR GA BW CO TR"), middle: ["openPegs", "sweepers", "slalom", "spinners", "funnel"], theme: "slate", target: 120 },
  E14: { title: "Sun & Moon", countries: C("JP BD TR VN IN ID US CO NG CI ML GN"), middle: ["bumperField", "densePegs", "spinners"], theme: "meadow", target: 60 },
  E15: { title: "Central Europe", countries: C("DE AT CH PL HU UA RO BG IT FR NL BE"), middle: ["slalom", "funnel", "bumperField", "sweepers"], theme: "snow", target: 90 },
  E16: { title: "Ocean to Ocean", countries: C("US CO GB IE IS NO JP ID TH VN IN MU"), middle: ["sweepers", "openPegs", "funnel", "spinners", "slalom", "bumperField"], theme: "classic", target: 120 },
  E17: { title: "Green Flags", countries: C("NG IE IT IN BD ML GN CI SL GA BW LT"), middle: ["densePegs", "funnel", "slalom"], theme: "sunset", target: 60 },
  E18: { title: "Grand Final", countries: C("PL LV MU VN HU IN BG AT TH DE LT SE"), middle: ["spinners", "densePegs", "sweepers", "bumperField", "slalom", "funnel"], theme: "alpine", target: 120 },
  E08: { title: "Baltic & Balkans", countries: C("EE LV LT PL UA RO BG HU AT GR TR FI"), middle: ["openPegs", "spinners", "funnel", "bumperField"], theme: "alpine", target: 90 },
};

const segsFor = (target) => Math.max(6, Math.round((target - 4 - 11) / 4.4));

async function make(id, tries) {
  const ep = EPISODES[id];
  if (!ep) throw new Error(`unknown episode ${id}`);
  const nSegs = segsFor(ep.target);
  // deterministic seed range per episode so results are reproducible
  const base = Number(id.slice(1)) * 1000;
  let best = null;
  for (let s = base; s < base + tries; s++) {
    const r = await simulateV3({ seed: s, record: false, nSegs, middle: ep.middle, countries: ep.countries });
    if (!r.score.allFinished) continue;
    const video = 2 + r.score.lastSeconds + 2;
    const pick = Math.min(r.score.leadChanges, 30) + (r.score.marginFrames <= 3 ? 6 : r.score.marginFrames <= 10 ? 3 : 0) - 4 * r.nudges.length - Math.abs(video - ep.target) / 1.5;
    if (!best || pick > best.pick) best = { seed: s, pick, video, nudges: r.nudges.length, score: r.score };
  }
  const bake = await simulateV3({ seed: best.seed, digest: md5, nSegs, middle: ep.middle, countries: ep.countries, meta: { id, title: ep.title, theme: ep.theme } });
  mkdirSync("public/episodes", { recursive: true });
  writeFileSync(`public/episodes/${id}.json`, JSON.stringify(bake));
  const summary = { id, title: ep.title, theme: ep.theme, nSegs, seed: best.seed, videoSeconds: +best.video.toFixed(1), nudges: best.nudges,
    leadChanges: bake.score.leadChanges, marginFrames: bake.score.marginFrames, finishOrder: bake.finish.map((f) => bake.countries[f.ball].id).join(" "), sha256: hashBake(bake).slice(0, 16) };
  console.log(JSON.stringify(summary));
  return summary;
}

const [cmd = "list", id, tries = "30"] = process.argv.slice(2);
if (cmd === "list") for (const [k, e] of Object.entries(EPISODES)) console.log(k, e.title, e.theme, `${e.target}s`, e.countries.map((c) => c.id).join(" "));
else if (cmd === "make") await make(id, Number(tries));
