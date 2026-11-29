// Race engine v2: start pen + gate + countdown, 8 ball types, 3-segment switchback course
// with drops, peg forest, counter-rotating spinners, sweeper, split lanes and bumpers.
// Same determinism rules as v1 (see knowledge/physics-and-simulation/determinism-and-seeds.md).

import RAPIER from "@dimforge/rapier3d-compat";
import { mulberry32, initRapier } from "./sim-core.mjs";

export const PHYSICS_HZ = 120;
export const FPS = 30;
export const STEPS_PER_FRAME = PHYSICS_HZ / FPS;
export const COUNTDOWN_FRAMES = 120; // 4 s "pick your ball" + 3-2-1, gate opens at this frame
export const GATE_OPEN_FRAMES = 8;
export const MAX_SECONDS = 45;

// 18-degree slope literals (no Math.sin/cos at build time)
const C = 0.9510565163, S = 0.3090169944, QH = 0.156434465, QW = 0.9876883406;
const HW = 4; // half width of every lane

// ---- Ball types -------------------------------------------------------------------
// physics: radius (m), density, restitution, friction, angular damping
// look: colour + material style used by the renderer
export const BALL_TYPES = [
  { name: "Steel", r: 0.4, density: 4.0, rest: 0.2, fric: 0.3, angDamp: 0.1, look: { color: "#c9d1db", style: "metal" } },
  { name: "Rubber", r: 0.4, density: 1.1, rest: 0.85, fric: 0.9, angDamp: 0.2, look: { color: "#ff3b3b", style: "matte" } },
  { name: "Glass", r: 0.4, density: 2.5, rest: 0.5, fric: 0.12, angDamp: 0.05, look: { color: "#8fe3ff", style: "glass" } },
  { name: "Wood", r: 0.42, density: 0.6, rest: 0.35, fric: 0.6, angDamp: 0.25, look: { color: "#b07a45", style: "wood" } },
  { name: "Boulder", r: 0.55, density: 1.6, rest: 0.25, fric: 0.5, angDamp: 0.2, look: { color: "#7d7a8c", style: "stone" } },
  { name: "Pebble", r: 0.3, density: 1.2, rest: 0.5, fric: 0.4, angDamp: 0.15, look: { color: "#ffd23f", style: "matte" } },
  { name: "Neon", r: 0.38, density: 0.4, rest: 0.7, fric: 0.3, angDamp: 0.1, look: { color: "#39ff88", style: "neon" } },
  { name: "Gold", r: 0.4, density: 3.0, rest: 0.3, fric: 0.4, angDamp: 0.12, look: { color: "#ffc53d", style: "gold" } },
];

// ---- Course geometry ----------------------------------------------------------------
const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
const mul = (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k });

function segment(origin, dir, length) {
  return {
    O: origin, dir, L: length,
    u: { x: 0, y: -S, z: dir * C }, // down-slope
    n: { x: 0, y: C, z: dir * S }, // surface normal
    q: { x: dir * QH, y: 0, z: 0, w: QW },
  };
}
export const P = (seg, x, h, s) => add(add(add(seg.O, { x, y: 0, z: 0 }), mul(seg.n, h)), mul(seg.u, s));
const r4 = (v) => Math.round(v * 10000) / 10000;

export function buildCourse() {
  const L1 = 24, L2 = 22, L3 = 24;
  const seg1 = segment({ x: 0, y: 0, z: 0 }, 1, L1);
  const E1 = P(seg1, 0, 0, L1);
  const seg2 = segment(add(E1, { x: 0, y: -3.6, z: 1.7 }), -1, L2);
  const E2 = P(seg2, 0, 0, L2);
  const seg3 = segment(add(E2, { x: 0, y: -3.6, z: -1.7 }), 1, L3);
  const E3 = P(seg3, 0, 0, L3);
  const segs = [seg1, seg2, seg3];
  const statics = []; // {shape, kind, pos, rot, half | (halfHeight, radius)}
  const box = (kind, pos, half, rot = { x: 0, y: 0, z: 0, w: 1 }, extra = {}) => statics.push({ shape: "box", kind, pos, half, rot, ...extra });
  const cyl = (kind, pos, halfHeight, radius, rot, extra = {}) => statics.push({ shape: "cyl", kind, pos, halfHeight, radius, rot, ...extra });

  segs.forEach((g, i) => {
    box("floor", P(g, 0, -0.25, g.L / 2), { x: HW + 0.4, y: 0.25, z: g.L / 2 + 0.3 }, g.q, { section: i });
    for (const side of [-1, 1]) box("wall", P(g, side * (HW + 0.2), 1.2, g.L / 2), { x: 0.2, y: 1.45, z: g.L / 2 + 0.3 }, g.q);
  });
  box("wall", P(seg1, 0, 1.2, -0.45), { x: HW + 0.4, y: 1.45, z: 0.2 }, seg1.q); // pen back wall

  // drops: world-aligned catch wall + side walls between segments
  const drop = (E, nextO, zSign) => {
    const top = E.y + 2.8, bottom = nextO.y - 0.6;
    const zWall = E.z + zSign * 2.5;
    box("dropwall", { x: 0, y: (top + bottom) / 2, z: zWall }, { x: HW + 0.4, y: (top - bottom) / 2, z: 0.2 });
    for (const side of [-1, 1]) box("wall", { x: side * (HW + 0.2), y: (top + bottom) / 2, z: E.z + zSign * 1.0 }, { x: 0.2, y: (top - bottom) / 2, z: 1.7 });
    return { x: 0, y: (E.y + nextO.y) / 2, z: E.z + zSign * 1.2 };
  };
  const drop1 = drop(E1, seg2.O, 1);
  const drop2 = drop(E2, seg3.O, -1);

  // seg1: peg forest
  for (let row = 0; row < 6; row++) {
    const s = 7 + row * 2.4;
    for (const x of row % 2 === 0 ? [-2, 0, 2] : [-1, 1]) cyl("peg", P(seg1, x, 0.7, s), 0.7, 0.22, seg1.q);
  }
  // seg2: bumper posts after the spinners
  for (const x of [-1.8, 1.8]) cyl("bumper", P(seg2, x, 0.6, 18), 0.6, 0.45, seg2.q);
  // seg3: split lanes + lane bumpers
  box("divider", P(seg3, 0, 0.5, 13.5), { x: 0.15, y: 0.5, z: 3.5 }, seg3.q);
  for (const x of [-2, 2]) cyl("bumper", P(seg3, x, 0.6, 12.5), 0.6, 0.4, seg3.q);
  // finish run-out (flat, tall walls)
  const runY = E3.y - 0.6;
  box("floor", { x: 0, y: runY - 0.25, z: E3.z + 7 }, { x: HW + 0.4, y: 0.25, z: 7.6 }, undefined, { section: 3 });
  for (const side of [-1, 1]) box("wall", { x: side * (HW + 0.2), y: runY + 1.6, z: E3.z + 7 }, { x: 0.2, y: 1.9, z: 7.6 });
  box("wall", { x: 0, y: runY + 1.6, z: E3.z + 14.6 }, { x: HW + 0.4, y: 1.9, z: 0.2 });

  const finishS = 22;
  return {
    segs, statics, drops: [drop1, drop2], finishS, E3,
    offsets: [0, L1, L1 + L2], total: L1 + L2 + L3,
    finishProgress: L1 + L2 + finishS,
    gate: { s: 3.6, half: { x: HW, y: 0.6, z: 0.12 } },
    spinners: [{ s: 6, x: -1.4, halfLength: 1.4, w: 2.2 }, { s: 13, x: 1.4, halfLength: 1.4, w: -2.2 }],
    sweeper: { s: 5, amp: 2.6, periodSteps: 312, half: { x: 0.25, y: 0.5, z: 1.4 } },
    slots: { xs: [-2.4, -0.8, 0.8, 2.4], ss: [2.7, 1.2] },
  };
}

// Course progress (metres along the course) for a world position, or null if not on a segment.
export function progressOf(course, p) {
  for (let i = 2; i >= 0; i--) {
    const g = course.segs[i];
    const rel = { x: p.x - g.O.x, y: p.y - g.O.y, z: p.z - g.O.z };
    const s = rel.y * g.u.y + rel.z * g.u.z;
    const h = rel.y * g.n.y + rel.z * g.n.z;
    if (s >= -1 && s <= g.L + 0.5 && h > -1 && h < 4 && Math.abs(rel.x) < HW + 1) {
      return course.offsets[i] + Math.min(Math.max(s, 0), g.L);
    }
  }
  if (p.z > course.E3.z && p.y < course.E3.y + 3) return course.total + (p.z - course.E3.z);
  return null;
}

// ---- Simulation ------------------------------------------------------------------------
export async function simulateV2({ seed, record = true, digest = null }) {
  await initRapier();
  const rand = mulberry32(seed);
  const course = buildCourse();
  const world = new RAPIER.World({ x: 0, y: -1.6 * 9.81, z: 0 }); // arcade gravity
  world.timestep = 1 / PHYSICS_HZ;
  const events = new RAPIER.EventQueue(true);

  const fixed = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  for (const st of course.statics) {
    const d = st.shape === "box" ? RAPIER.ColliderDesc.cuboid(st.half.x, st.half.y, st.half.z) : RAPIER.ColliderDesc.cylinder(st.halfHeight, st.radius);
    d.setTranslation(st.pos.x, st.pos.y, st.pos.z).setRotation(st.rot);
    if (st.kind === "peg") d.setRestitution(0.9).setFriction(0.1);
    else if (st.kind === "bumper") d.setRestitution(1.1).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max).setFriction(0.05);
    else if (st.kind === "wall" || st.kind === "divider") d.setRestitution(0.5).setFriction(0.1);
    else if (st.kind === "dropwall") d.setRestitution(0.1).setFriction(0.3);
    else d.setRestitution(0.2).setFriction(0.5);
    world.createCollider(d, fixed);
  }

  const [g1, g2, g3] = course.segs;
  // gate (kinematic, retracts into the floor along -normal)
  const gateHome = P(g1, 0, course.gate.half.y, course.gate.s);
  const gate = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(gateHome.x, gateHome.y, gateHome.z).setRotation(g1.q));
  world.createCollider(RAPIER.ColliderDesc.cuboid(course.gate.half.x, course.gate.half.y, course.gate.half.z).setFriction(0.2), gate);
  // spinners on seg2 (rotate about seg2 normal)
  const spinners = course.spinners.map((sp) => {
    const c = P(g2, sp.x, 0.4, sp.s);
    const b = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicVelocityBased().setTranslation(c.x, c.y, c.z).setRotation(g2.q));
    b.setAngvel(mul(g2.n, sp.w), true);
    world.createCollider(RAPIER.ColliderDesc.cuboid(sp.halfLength, 0.35, 0.18).setRestitution(0.7), b);
    return b;
  });
  // sweeper on seg3 (slides across the lane, triangle wave)
  const swBase = P(g3, 0, course.sweeper.half.y + 0.02, course.sweeper.s);
  const sweeper = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(swBase.x, swBase.y, swBase.z).setRotation(g3.q));
  world.createCollider(RAPIER.ColliderDesc.cuboid(course.sweeper.half.x, course.sweeper.half.y, course.sweeper.half.z).setRestitution(0.6), sweeper);

  // balls: seeded start-slot draw (Fisher-Yates), small jitter
  const order = BALL_TYPES.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const slotOf = new Array(BALL_TYPES.length);
  order.forEach((ballIdx, slot) => { slotOf[ballIdx] = slot; });
  const balls = [];
  const colliderToBall = new Map();
  BALL_TYPES.forEach((t, i) => {
    const slot = slotOf[i];
    const x = course.slots.xs[slot % 4] + (rand() - 0.5) * 0.3;
    const s = course.slots.ss[Math.floor(slot / 4)];
    const p = P(g1, x, t.r + 0.03, s);
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setCcdEnabled(true)
      .setLinearDamping(0.02).setAngularDamping(t.angDamp));
    const col = world.createCollider(RAPIER.ColliderDesc.ball(t.r).setDensity(t.density).setRestitution(t.rest).setFriction(t.fric)
      .setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(40 * t.density), body);
    colliderToBall.set(col.handle, i);
    balls.push(body);
  });

  const frames = [], kin = [], progress = [], contactEvents = [], finish = [];
  const best = new Array(balls.length).fill(0);
  const finished = new Set();
  let step = 0;
  const gateOpenStep = COUNTDOWN_FRAMES * STEPS_PER_FRAME;
  const gateSteps = GATE_OPEN_FRAMES * STEPS_PER_FRAME;
  const maxFrames = MAX_SECONDS * FPS;

  for (let f = 0; f < maxFrames; f++) {
    for (let k = 0; k < STEPS_PER_FRAME; k++, step++) {
      // gate: linear retraction by 1.5 m along -normal after the countdown
      const t = Math.min(Math.max(step - gateOpenStep, 0), gateSteps) / gateSteps;
      gate.setNextKinematicTranslation(add(gateHome, mul(g1.n, -1.5 * t)));
      // sweeper: triangle wave in [-amp, amp]
      const ph = (step % course.sweeper.periodSteps) / course.sweeper.periodSteps;
      const xw = course.sweeper.amp * (4 * Math.abs(ph - 0.5) - 1);
      sweeper.setNextKinematicTranslation({ x: swBase.x + xw, y: swBase.y, z: swBase.z });
      world.step(events);
      events.drainContactForceEvents((e) => {
        const a = colliderToBall.get(e.collider1()), b = colliderToBall.get(e.collider2());
        const ball = a ?? b;
        if (ball !== undefined) contactEvents.push({ f, ball, mag: r4(e.totalForceMagnitude() / BALL_TYPES[ball].density), pair: a !== undefined && b !== undefined });
      });
    }
    const prog = balls.map((body, i) => {
      const p = progressOf(course, body.translation());
      if (p !== null && p > best[i]) best[i] = p;
      if (!finished.has(i) && best[i] >= course.finishProgress) { finished.add(i); finish.push({ ball: i, frame: f }); }
      return Math.round(best[i] * 100) / 100;
    });
    progress.push(prog);
    if (record) {
      const row = [];
      for (const body of balls) { const t = body.translation(), q = body.rotation(); row.push(r4(t.x), r4(t.y), r4(t.z), r4(q.x), r4(q.y), r4(q.z), r4(q.w)); }
      frames.push(row);
      const gt = gate.translation(), sw = sweeper.translation();
      kin.push([r4(gt.x), r4(gt.y), r4(gt.z), ...spinners.flatMap((b) => { const q = b.rotation(); return [r4(q.x), r4(q.y), r4(q.z), r4(q.w)]; }), r4(sw.x), r4(sw.y), r4(sw.z)]);
    }
    if (finished.size === balls.length && f >= finish[finish.length - 1].frame + FPS * 3) break;
  }
  const snapshotHash = digest ? await digest(world.takeSnapshot()) : null;
  world.free(); events.free();

  const bake = {
    version: 2, seed, fps: FPS, physicsHz: PHYSICS_HZ, countdownFrames: COUNTDOWN_FRAMES,
    frameCount: progress.length,
    balls: BALL_TYPES, slotOf,
    course: {
      segs: course.segs.map((g) => ({ O: g.O, dir: g.dir, L: g.L, u: g.u, n: g.n, q: g.q })),
      statics: course.statics, drops: course.drops, offsets: course.offsets, total: course.total,
      finishProgress: course.finishProgress, finishS: course.finishS, E3: course.E3,
      gate: course.gate, spinners: course.spinners, sweeper: course.sweeper,
    },
    finish, progress, frames, kin,
    contactEvents: thinEvents(contactEvents),
    snapshotHash,
  };
  bake.score = scoreV2(bake);
  return bake;
}

function thinEvents(evts) {
  const best = new Map();
  for (const e of evts) {
    const k = `${e.ball}:${Math.floor(e.f / 3)}`;
    const cur = best.get(k);
    if (!cur || e.mag > cur.mag) best.set(k, e);
  }
  return [...best.values()].sort((a, b) => a.f - b.f || a.ball - b.ball);
}

export function leaderAt(bake, f) {
  const done = bake.finish.filter((x) => x.frame <= f);
  if (done.length) return done[0].ball;
  const p = bake.progress[f];
  let best = 0;
  for (let i = 1; i < p.length; i++) if (p[i] > p[best]) best = i;
  return best;
}

export function scoreV2(b) {
  let leadChanges = 0, prev = -1;
  for (let f = b.countdownFrames; f < b.progress.length; f++) {
    const l = leaderAt(b, f);
    if (prev !== -1 && l !== prev) leadChanges++;
    prev = l;
  }
  const allFinished = b.finish.length === b.balls.length;
  const margin = b.finish.length >= 2 ? b.finish[1].frame - b.finish[0].frame : Infinity;
  const marginBonus = margin <= 2 ? 6 : margin <= 6 ? 3 : margin <= 15 ? 1 : 0;
  let lateLeadChange = false;
  if (b.finish.length) {
    const end = b.finish[0].frame, start = b.countdownFrames + Math.floor((end - b.countdownFrames) * 2 / 3);
    for (let f = start; f < end; f++) if (leaderAt(b, f) !== b.finish[0].ball) { lateLeadChange = true; break; }
  }
  const raceSeconds = b.finish.length ? (b.finish[0].frame - b.countdownFrames) / b.fps : null;
  const total = Math.min(leadChanges, 15) + marginBonus + (lateLeadChange ? 4 : 0) + (allFinished ? 0 : -20);
  return { leadChanges, marginFrames: margin, lateLeadChange, allFinished, raceSeconds, total };
}
