// Race engine v3 — "country race": 12 identical balls (flags are visual only), long straight
// course of 5 descending sections joined by drops, start gate, one continuous camera.
// Same determinism rules as v1/v2.

import RAPIER from "@dimforge/rapier3d-compat";
import { mulberry32, initRapier } from "./sim-core.mjs";

export const PHYSICS_HZ = 120;
export const FPS = 30;
export const STEPS_PER_FRAME = PHYSICS_HZ / FPS;
export const HOLD_FRAMES = 60; // gate holds the balls for 2 s, no countdown
export const GATE_OPEN_FRAMES = 8;
export const MAX_SECONDS = 200;

// Countries: id = ISO-like code used by the renderer to draw the flag. All balls are identical.
export const COUNTRIES = [
  { id: "US", name: "United States" }, { id: "GB", name: "United Kingdom" }, { id: "ID", name: "Indonesia" },
  { id: "JP", name: "Japan" }, { id: "DE", name: "Germany" }, { id: "FR", name: "France" },
  { id: "IT", name: "Italy" }, { id: "NL", name: "Netherlands" }, { id: "SE", name: "Sweden" },
  { id: "IE", name: "Ireland" }, { id: "PL", name: "Poland" }, { id: "UA", name: "Ukraine" },
];
export const BALL = { r: 0.4, density: 1.2, rest: 0.45, fric: 0.35, angDamp: 0.15, linDamp: 0.7 }; // linDamp caps speed at ~5 m/s

const C = 0.9510565163, S = 0.3090169944, QH = 0.156434465, QW = 0.9876883406; // 18 degrees
const HW = 4;
const SEG_L = 26;
export const N_SEGS = 24; // ~2-minute video (measured: ~4.4 s per section)

const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
const mul = (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k });
const r4 = (v) => Math.round(v * 10000) / 10000;
const U = { x: 0, y: -S, z: C }, N = { x: 0, y: C, z: S }, Q = { x: QH, y: 0, z: 0, w: QW };
export const P = (O, x, h, s) => add(add(add(O, { x, y: 0, z: 0 }), mul(N, h)), mul(U, s));

// Section types cycle through the middle of the course; each repeat is mirrored / shifted so
// consecutive cycles don't look identical. Gaps stay >= 2x ball diameter (stall findings).
export const MIDDLE = ["spinners", "densePegs", "sweepers", "openPegs"];
export const SECTION_TYPES = ["spinners", "densePegs", "sweepers", "openPegs", "slalom", "funnel", "bumperField"];
const qmul = (a, b) => ({
  x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
  y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
  z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
});
const S75 = 0.1305261922, C75 = 0.9914448614; // half-angle of 15 degrees (funnel walls)

export function buildCourse(nSegs = N_SEGS, middle = MIDDLE) {
  const origins = [{ x: 0, y: 0, z: 0 }];
  for (let i = 1; i < nSegs; i++) origins.push(add(P(origins[i - 1], 0, 0, SEG_L), { x: 0, y: -2.6, z: 1.2 }));
  const statics = [], spinners = [], sweepers = [], types = [];
  const box = (kind, pos, half, rot = Q, extra = {}) => statics.push({ shape: "box", kind, pos, half, rot, ...extra });
  const cyl = (kind, pos, halfHeight, radius) => statics.push({ shape: "cyl", kind, pos, halfHeight, radius, rot: Q });

  origins.forEach((O, i) => {
    box("floor", P(O, 0, -0.25, SEG_L / 2 - 0.15), { x: HW + 0.4, y: 0.25, z: SEG_L / 2 + 0.45 }, Q, { section: i % 2 });
    for (const side of [-1, 1]) box("wall", P(O, side * (HW + 0.2), 1.4, SEG_L / 2), { x: 0.2, y: 1.65, z: SEG_L / 2 + 0.3 });
    if (i > 0) {
      const E = P(origins[i - 1], 0, 0, SEG_L);
      for (const side of [-1, 1]) box("wall", { x: side * (HW + 0.2), y: (E.y + O.y) / 2 + 1.2, z: (E.z + O.z) / 2 + 1.5 }, { x: 0.2, y: 3.2, z: 3.2 }, { x: 0, y: 0, z: 0, w: 1 });
    }
    if (i === 0) {
      types.push("start");
      box("wall", P(O, 0, 1.4, -0.45), { x: HW + 0.4, y: 1.65, z: 0.2 }); // pen back wall
      for (let row = 0; row < 6; row++) for (const x of row % 2 === 0 ? [-2, 0, 2] : [-1, 1]) cyl("peg", P(O, x, 0.7, 10 + row * 2.6), 0.7, 0.15);
      return;
    }
    if (i === nSegs - 1) {
      types.push("finish");
      box("divider", P(O, 0, 0.5, 10), { x: 0.15, y: 0.5, z: 4 });
      for (const x of [-2, 0, 2]) cyl("peg", P(O, x, 0.7, 17), 0.7, 0.15);
      return;
    }
    const cycle = Math.floor((i - 1) / middle.length);
    const type = middle[(i - 1) % middle.length];
    const m = cycle % 2 === 0 ? 1 : -1; // mirror every other cycle
    const ds = (cycle % 3) * 0.8; // shift obstacles along the slope per cycle
    types.push(type);
    if (type === "spinners") {
      spinners.push({ seg: i, s: 7 + ds, x: -1.4 * m, halfLength: 1.4, w: 2.0 * m });
      spinners.push({ seg: i, s: 13.5 + ds, x: 1.4 * m, halfLength: 1.4, w: -2.0 * m });
      for (const x of [-1.8, 1.8]) cyl("bumper", P(O, x, 0.6, 20 + ds), 0.6, 0.35);
    } else if (type === "densePegs") {
      for (let row = 0; row < 8; row++) for (const x of row % 2 === 0 ? [-2.4, 0, 2.4] : [-1.2, 1.2]) cyl("peg", P(O, x * m, 0.7, 5 + ds + row * 2.2), 0.7, 0.15);
    } else if (type === "sweepers") {
      sweepers.push({ seg: i, s: 7 + ds, amp: 2.6, periodSteps: 336 - cycle * 24, phase: 0 });
      sweepers.push({ seg: i, s: 15 + ds, amp: 2.6, periodSteps: 336 - cycle * 24, phase: 168 });
      for (const x of [-2, 2]) cyl("bumper", P(O, x, 0.6, 22), 0.6, 0.4);
    } else if (type === "slalom") {
      for (let k = 0; k < 6; k++) cyl("bumper", P(O, (k % 2 === 0 ? -1.5 : 1.5) * m, 0.6, 4 + ds + k * 3.2), 0.6, 0.3);
    } else if (type === "funnel") {
      for (const side of [-1, 1]) {
        const rot = qmul(Q, { x: 0, y: side * S75, z: 0, w: C75 }); // converge toward the centre
        statics.push({ shape: "box", kind: "divider", pos: P(O, side * 2.13, 0.6, 12 + ds), half: { x: 0.15, y: 0.6, z: 3.0 }, rot });
      }
      for (const x of [-2, 0, 2]) cyl("peg", P(O, x, 0.7, 20 + ds), 0.7, 0.15);
    } else if (type === "bumperField") {
      for (let row = 0; row < 5; row++) for (const x of row % 2 === 0 ? [-2.2, 0, 2.2] : [-1.1, 1.1]) cyl("bumper", P(O, x * m, 0.6, 5 + ds + row * 3.4), 0.6, 0.32);
    } else {
      // open pegs: sparse diagonal line of posts that funnels balls across the lane
      for (let k = 0; k < 5; k++) cyl("peg", P(O, m * (-2.4 + k * 1.2), 0.7, 6 + ds + k * 3), 0.7, 0.15);
      for (const x of [-1.6, 1.6]) cyl("bumper", P(O, x, 0.6, 21), 0.6, 0.35);
    }
  });
  // run-out
  const E = P(origins[nSegs - 1], 0, 0, SEG_L);
  const runY = E.y - 0.6;
  box("floor", { x: 0, y: runY - 0.25, z: E.z + 8 }, { x: HW + 0.4, y: 0.25, z: 8.6 }, { x: 0, y: 0, z: 0, w: 1 }, { section: 2 });
  for (const side of [-1, 1]) box("wall", { x: side * (HW + 0.2), y: runY + 1.6, z: E.z + 8 }, { x: 0.2, y: 1.9, z: 8.6 }, { x: 0, y: 0, z: 0, w: 1 });
  box("wall", { x: 0, y: runY + 1.6, z: E.z + 16.6 }, { x: HW + 0.4, y: 1.9, z: 0.2 }, { x: 0, y: 0, z: 0, w: 1 });

  return {
    origins, statics, types, segL: SEG_L, total: nSegs * SEG_L, end: E,
    finishS: 23, finishProgress: (nSegs - 1) * SEG_L + 23,
    u: U, n: N, q: Q,
    gate: { s: 4.2, half: { x: HW, y: 0.6, z: 0.12 } },
    spinners, sweepers,
    sweeperHalf: { x: 0.25, y: 0.5, z: 1.4 },
    slots: { xs: [-2.4, -0.8, 0.8, 2.4], ss: [3.3, 2.2, 1.1] },
  };
}

export function progressOf(c, p) {
  for (let i = c.origins.length - 1; i >= 0; i--) {
    const O = c.origins[i];
    const rel = { x: p.x - O.x, y: p.y - O.y, z: p.z - O.z };
    const s = rel.y * U.y + rel.z * U.z, h = rel.y * N.y + rel.z * N.z;
    if (s >= -1.5 && s <= SEG_L + 0.5 && h > -1 && h < 5 && Math.abs(rel.x) < HW + 1) return i * SEG_L + Math.min(Math.max(s, 0), SEG_L);
  }
  if (p.z > c.end.z && p.y < c.end.y + 3) return c.total + (p.z - c.end.z);
  return null;
}

export async function simulateV3({ seed, record = true, digest = null, nSegs = N_SEGS, middle = MIDDLE, countries = COUNTRIES, meta = {} }) {
  await initRapier();
  const rand = mulberry32(seed);
  const c = buildCourse(nSegs, middle);
  const world = new RAPIER.World({ x: 0, y: -1.6 * 9.81, z: 0 });
  world.timestep = 1 / PHYSICS_HZ;
  const events = new RAPIER.EventQueue(true);
  const fixed = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  for (const st of c.statics) {
    const d = st.shape === "box" ? RAPIER.ColliderDesc.cuboid(st.half.x, st.half.y, st.half.z) : RAPIER.ColliderDesc.cylinder(st.halfHeight, st.radius);
    d.setTranslation(st.pos.x, st.pos.y, st.pos.z).setRotation(st.rot);
    if (st.kind === "peg") d.setRestitution(0.8).setFriction(0.1);
    else if (st.kind === "bumper") d.setRestitution(1.0).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max).setFriction(0.05);
    else if (st.kind === "wall" || st.kind === "divider") d.setRestitution(0.4).setFriction(0.1);
    else d.setRestitution(0.2).setFriction(0.5);
    world.createCollider(d, fixed);
  }
  const O = c.origins;
  const gateHome = P(O[0], 0, c.gate.half.y, c.gate.s);
  const gate = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(gateHome.x, gateHome.y, gateHome.z).setRotation(Q));
  world.createCollider(RAPIER.ColliderDesc.cuboid(c.gate.half.x, c.gate.half.y, c.gate.half.z).setFriction(0.2), gate);
  const spinners = c.spinners.map((sp) => {
    const p = P(O[sp.seg], sp.x, 0.4, sp.s);
    const b = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicVelocityBased().setTranslation(p.x, p.y, p.z).setRotation(Q));
    b.setAngvel(mul(N, sp.w), true);
    world.createCollider(RAPIER.ColliderDesc.cuboid(sp.halfLength, 0.35, 0.18).setRestitution(0.6), b);
    return b;
  });
  const sweepers = c.sweepers.map((sw) => {
    const base = P(O[sw.seg], 0, c.sweeperHalf.y + 0.02, sw.s);
    const b = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(base.x, base.y, base.z).setRotation(Q));
    world.createCollider(RAPIER.ColliderDesc.cuboid(c.sweeperHalf.x, c.sweeperHalf.y, c.sweeperHalf.z).setRestitution(0.5), b);
    return { b, base, ...sw };
  });

  // seeded start-slot draw
  const order = countries.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const slotOf = new Array(countries.length);
  order.forEach((ball, slot) => { slotOf[ball] = slot; });
  const balls = [], colliderToBall = new Map();
  countries.forEach((_, i) => {
    const slot = slotOf[i];
    const p = P(O[0], c.slots.xs[slot % 4] + (rand() - 0.5) * 0.3, BALL.r + 0.03, c.slots.ss[Math.floor(slot / 4)]);
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setCcdEnabled(true).setLinearDamping(BALL.linDamp).setAngularDamping(BALL.angDamp));
    const col = world.createCollider(RAPIER.ColliderDesc.ball(BALL.r).setDensity(BALL.density).setRestitution(BALL.rest).setFriction(BALL.fric)
      .setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(45), body);
    colliderToBall.set(col.handle, i);
    balls.push(body);
  });

  const frames = [], kin = [], progress = [], contactEvents = [], finish = [], nudges = [];
  const best = new Array(balls.length).fill(0), finished = new Set();
  const openStep = HOLD_FRAMES * STEPS_PER_FRAME, openSteps = GATE_OPEN_FRAMES * STEPS_PER_FRAME;
  let step = 0;
  for (let f = 0; f < MAX_SECONDS * FPS; f++) {
    for (let k = 0; k < STEPS_PER_FRAME; k++, step++) {
      const t = Math.min(Math.max(step - openStep, 0), openSteps) / openSteps;
      gate.setNextKinematicTranslation(add(gateHome, mul(N, -1.5 * t)));
      for (const sw of sweepers) {
        const ph = ((step + sw.phase) % sw.periodSteps) / sw.periodSteps;
        sw.b.setNextKinematicTranslation({ x: sw.base.x + sw.amp * (4 * Math.abs(ph - 0.5) - 1), y: sw.base.y, z: sw.base.z });
      }
      world.step(events);
      events.drainContactForceEvents((e) => {
        const a = colliderToBall.get(e.collider1()), b = colliderToBall.get(e.collider2());
        const ball = a ?? b;
        if (ball !== undefined) contactEvents.push({ f, ball, mag: r4(e.totalForceMagnitude()), pair: a !== undefined && b !== undefined });
      });
    }
    // anti-stall nudge: a ball with < 5 cm progress over the last 45 frames (1.5 s) gets a small
    // sideways impulse (direction from the seeded PRNG). Deterministic; documented in the KB.
    if (f >= HOLD_FRAMES + 45) {
      const back = progress[f - 45];
      balls.forEach((body, i) => {
        if (finished.has(i) || best[i] - back[i] >= 0.05 || best[i] < 1) return;
        const m = body.mass();
        const side = rand() < 0.5 ? -1 : 1;
        body.applyImpulse({ x: side * 1.2 * m, y: U.y * 0.6 * m, z: U.z * 0.6 * m }, true);
        nudges.push({ f, ball: i });
      });
    }
    progress.push(balls.map((body, i) => {
      const p = progressOf(c, body.translation());
      if (p !== null && p > best[i]) best[i] = p;
      if (!finished.has(i) && best[i] >= c.finishProgress) { finished.add(i); finish.push({ ball: i, frame: f }); }
      return Math.round(best[i] * 100) / 100;
    }));
    if (record) {
      const row = [];
      for (const body of balls) { const t = body.translation(), q = body.rotation(); row.push(r4(t.x), r4(t.y), r4(t.z), r4(q.x), r4(q.y), r4(q.z), r4(q.w)); }
      frames.push(row);
      const g = gate.translation();
      kin.push([r4(g.x), r4(g.y), r4(g.z), ...spinners.flatMap((b) => { const q = b.rotation(); return [r4(q.x), r4(q.y), r4(q.z), r4(q.w)]; }),
        ...sweepers.flatMap((sw) => { const t = sw.b.translation(); return [r4(t.x), r4(t.y), r4(t.z)]; })]);
    }
    if (finished.size === balls.length && f >= finish[finish.length - 1].frame + FPS * 3) break;
  }
  const snapshotHash = digest ? await digest(world.takeSnapshot()) : null;
  world.free(); events.free();

  const bake = {
    version: 3, seed, fps: FPS, holdFrames: HOLD_FRAMES, frameCount: progress.length,
    countries, ball: BALL, slotOf, meta,
    course: { origins: c.origins, types: c.types, statics: c.statics, segL: c.segL, total: c.total, end: c.end, finishS: c.finishS, finishProgress: c.finishProgress,
      u: c.u, n: c.n, q: c.q, gate: c.gate, spinners: c.spinners, sweepers: c.sweepers, sweeperHalf: c.sweeperHalf },
    finish, nudges, progress, frames, kin, contactEvents: thin(contactEvents), snapshotHash,
  };
  bake.score = score(bake);
  return bake;
}

function thin(evts) {
  const m = new Map();
  for (const e of evts) { const k = `${e.ball}:${Math.floor(e.f / 3)}`; const cur = m.get(k); if (!cur || e.mag > cur.mag) m.set(k, e); }
  return [...m.values()].sort((a, b) => a.f - b.f || a.ball - b.ball);
}

function score(b) {
  let leadChanges = 0, prev = -1;
  for (let f = b.holdFrames; f < b.progress.length; f++) {
    const done = b.finish.filter((x) => x.frame <= f);
    let l;
    if (done.length) l = done[0].ball;
    else { const p = b.progress[f]; l = 0; for (let i = 1; i < p.length; i++) if (p[i] > p[l]) l = i; }
    if (prev !== -1 && l !== prev) leadChanges++;
    prev = l;
  }
  const allFinished = b.finish.length === b.countries.length;
  const margin = b.finish.length >= 2 ? b.finish[1].frame - b.finish[0].frame : Infinity;
  const raceSeconds = b.finish.length ? (b.finish[0].frame - b.holdFrames) / b.fps : null;
  const lastSeconds = allFinished ? (b.finish[b.finish.length - 1].frame - b.holdFrames) / b.fps : null;
  const total = Math.min(leadChanges, 20) + (margin <= 3 ? 5 : margin <= 10 ? 2 : 0) + (allFinished ? 0 : -30);
  return { leadChanges, marginFrames: margin, allFinished, raceSeconds, lastSeconds, total };
}
