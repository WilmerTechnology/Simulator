// Node-only hashing helpers (kept out of sim-core so it also runs in a browser).
import { createHash } from "node:crypto";
export const md5 = (bytes) => createHash("md5").update(bytes).digest("hex");
export function hashBake(bake) {
  return createHash("sha256").update(JSON.stringify({ ...bake, snapshotHash: undefined })).digest("hex");
}
