// Synthesises original sound effects (no third-party audio) into public/sfx/*.wav.
// Deterministic: noise comes from the seeded PRNG.
import { writeFileSync, mkdirSync } from "node:fs";
import { mulberry32 } from "./sim-core.mjs";

const RATE = 44100;
function wav(samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(s * 32767))), 44 + i * 2));
  return buf;
}
function tone({ seconds, freqs, decay, noise = 0, seed = 1, gain = 0.8 }) {
  const rand = mulberry32(seed);
  const n = Math.floor(seconds * RATE);
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let s = 0;
    for (const [f, a] of freqs) s += a * Math.sin(2 * Math.PI * f * t);
    s += noise * (rand() * 2 - 1);
    out[i] = gain * s * Math.exp(-t * decay);
  }
  return out;
}
mkdirSync("public/sfx", { recursive: true });
// peg / wall "tick": bright, very short
writeFileSync("public/sfx/tick.wav", wav(tone({ seconds: 0.12, freqs: [[1850, 0.6], [2900, 0.25]], decay: 55, noise: 0.15, seed: 3 })));
// ball-to-ball "clack": mid, woody
writeFileSync("public/sfx/clack.wav", wav(tone({ seconds: 0.16, freqs: [[900, 0.5], [1320, 0.3]], decay: 38, noise: 0.25, seed: 5 })));
// finish "ding": bell-like
writeFileSync("public/sfx/ding.wav", wav(tone({ seconds: 1.2, freqs: [[880, 0.5], [1760, 0.2], [2640, 0.1]], decay: 3.2, seed: 7, gain: 0.6 })));
// v2: countdown beep, GO, gate clunk, metal clang
writeFileSync("public/sfx/beep.wav", wav(tone({ seconds: 0.25, freqs: [[660, 0.6], [1320, 0.15]], decay: 9, seed: 11, gain: 0.7 })));
writeFileSync("public/sfx/go.wav", wav(tone({ seconds: 0.6, freqs: [[990, 0.5], [1980, 0.2], [1485, 0.15]], decay: 4.5, seed: 13, gain: 0.75 })));
writeFileSync("public/sfx/clunk.wav", wav(tone({ seconds: 0.35, freqs: [[120, 0.7], [180, 0.3]], decay: 14, noise: 0.35, seed: 17, gain: 0.9 })));
writeFileSync("public/sfx/clang.wav", wav(tone({ seconds: 0.4, freqs: [[1230, 0.4], [2770, 0.25], [4110, 0.12]], decay: 12, noise: 0.08, seed: 19, gain: 0.6 })));
console.log("wrote public/sfx/{tick,clack,ding,beep,go,clunk,clang}.wav");
