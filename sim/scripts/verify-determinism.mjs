// Bakes the same seed twice (fresh worlds) and compares hashes.
import { simulate } from "./sim-core.mjs";
import { hashBake, md5 } from "./node-hash.mjs";

const seed = Number(process.argv[2] ?? 42);
const a = await simulate({ seed, digest: md5 });
const b = await simulate({ seed, digest: md5 });
const c = await simulate({ seed: seed + 1, digest: md5 });
const ha = hashBake(a), hb = hashBake(b), hc = hashBake(c);
console.log({ seed, runA: ha.slice(0, 16), runB: hb.slice(0, 16), identical: ha === hb && a.snapshotHash === b.snapshotHash, differentSeedDiffers: ha !== hc });
process.exit(ha === hb ? 0 : 1);
