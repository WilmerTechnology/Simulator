// Deterministic ball-race simulation core (proof-of-concept, R3).
// Physics: Rapier (WASM, @dimforge/rapier3d-compat). Units: metres, seconds. Y is up.
//
// Determinism rules followed here (see knowledge/physics-and-simulation/determinism-and-seeds.md):
// - fixed timestep, fixed step count per recorded frame
// - seeded integer PRNG (mulberry32) — never Math.random()
// - no Math.sin/Math.cos in world construction: rotation constants are literals
// - bodies/colliders always created in the same order
// - recorded values rounded to fixed decimals before serialisation

import RAPIER from "@dimforge/rapier3d-compat";

export const PHYSICS_HZ = 120; // physics steps per second
export const FPS = 30; // recorded / rendered frames per second
export const STEPS_PER_FRAME = PHYSICS_HZ / FPS;
export const MAX_SECONDS = 20;

// Track geometry -------------------------------------------------------------
// Ramp tilted 18 degrees about X so it descends toward +Z.
// q = (sin(9deg), 0, 0, cos(9deg)); cos/sin(18deg) for placing children.
// (10 degrees was tested first: balls stalled against pegs — see R3 report.)
export const TILT_Q = { x: 0.156434465, y: 0, z: 0, w: 0.9876883406 };
const COS = 0.9510565163;
const SIN = 0.3090169944;
export const RAMP = { halfWidth: 3, halfThick: 0.25, length: 40 };
export const FINISH_LOCAL_Z = 37; // finish line, measured along the ramp

// Convert ramp-local coordinates (x across, y = along surface normal, z = down-slope)
// to world coordinates. Origin = top-start of the ramp surface centre line.
export function rampToWorld(x, y, z) {
  return { x, y: y * COS - z * SIN, z: y * SIN + z * COS };
}

export const PEGS = (() => {
  // staggered rows: fixed track layout (seed only changes the start, not the track)
  const rows = [];
  for (let i = 0; i < 6; i++) {
    const z = 8 + i * 3.5;
    const xs = i % 2 === 0 ? [-1.5, 0, 1.5] : [-0.75, 0.75]; // every gap >= 1.3x ball diameter; no peg-wall pockets
    for (const x of xs) rows.push({ x, z });
  }
  return rows;
})();

export const SPINNER = { localZ: 31, halfLength: 2.0, halfHeight: 0.35, halfDepth: 0.2, angSpeed: 2.2 };

export const BALLS = [
  { name: "Ruby", color: "#e63946" },
  { name: "Sky", color: "#3a86ff" },
  { name: "Lime", color: "#80d641" },
  { name: "Sun", color: "#ffbe0b" },
  { name: "Violet", color: "#8338ec" },
  { name: "Coral", color: "#fb7f5c" },
  { name: "Mint", color: "#2ec4b6" },
  { name: "Ink", color: "#2b2d42" },
];
export const BALL_RADIUS = 0.4;

// Physics material presets (realistic vs arcade) — see realistic-vs-arcade.md
export const PRESETS = {
  arcade: { gravity: 1.6 * 9.81, ballRestitution: 0.55, ballFriction: 0.35, pegRestitution: 0.9, linDamp: 0.02, angDamp: 0.15 },
  realistic: { gravity: 9.81, ballRestitution: 0.3, ballFriction: 0.6, pegRestitution: 0.4, linDamp: 0.05, angDamp: 0.4 },
};

// Seeded PRNG ----------------------------------------------------------------
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let rapierReady = null;
export function initRapier() {
  if (!rapierReady) rapierReady = RAPIER.init();
  return rapierReady;
}

const r4 = (v) => Math.round(v * 10000) / 10000;

// Build world + simulate ---------------------------------------------------------
export async function simulate({ seed, preset = "arcade", record = true, digest = null }) {
  await initRapier();
  const P = PRESETS[preset];
  const rand = mulberry32(seed);
  const world = new RAPIER.World({ x: 0, y: -P.gravity, z: 0 });
  world.timestep = 1 / PHYSICS_HZ;
  const events = new RAPIER.EventQueue(true);

  // Static track (created in fixed order)
  const fixed = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  const rampC = rampToWorld(0, -RAMP.halfThick, RAMP.length / 2);
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(RAMP.halfWidth, RAMP.halfThick, RAMP.length / 2 + 1)
      .setTranslation(rampC.x, rampC.y, rampC.z).setRotation(TILT_Q).setFriction(0.5).setRestitution(0.2),
    fixed,
  );
  for (const side of [-1, 1]) {
    const c = rampToWorld(side * (RAMP.halfWidth + 0.2), 0.9, RAMP.length / 2);
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(0.2, 1.1, RAMP.length / 2 + 1)
        .setTranslation(c.x, c.y, c.z).setRotation(TILT_Q).setRestitution(0.5).setFriction(0.1),
      fixed,
    );
  }
  // back wall at the start
  const back = rampToWorld(0, 0.9, -1.2);
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(RAMP.halfWidth, 1.1, 0.2).setTranslation(back.x, back.y, back.z).setRotation(TILT_Q),
    fixed,
  );
  for (const p of PEGS) {
    const c = rampToWorld(p.x, 0.6, p.z);
    world.createCollider(
      RAPIER.ColliderDesc.cylinder(0.6, 0.22).setTranslation(c.x, c.y, c.z).setRotation(TILT_Q)
        .setRestitution(P.pegRestitution).setFriction(0.1),
      fixed,
    );
  }
  // run-out floor and end wall after the ramp
  const end = rampToWorld(0, 0, RAMP.length);
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(RAMP.halfWidth + 3, 0.25, 8).setTranslation(0, end.y - 0.25, end.z + 7).setFriction(0.9),
    fixed,
  );
  world.createCollider(RAPIER.ColliderDesc.cuboid(RAMP.halfWidth + 3, 2, 0.3).setTranslation(0, end.y + 1.5, end.z + 15), fixed);

  // Kinematic spinner (rotates about the ramp normal)
  const sc = rampToWorld(0, SPINNER.halfHeight + 0.02, SPINNER.localZ);
  const spinner = world.createRigidBody(
    RAPIER.RigidBodyDesc.kinematicVelocityBased().setTranslation(sc.x, sc.y, sc.z).setRotation(TILT_Q),
  );
  spinner.setAngvel({ x: 0, y: COS * SPINNER.angSpeed, z: SIN * SPINNER.angSpeed }, true);
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(SPINNER.halfLength, SPINNER.halfHeight, SPINNER.halfDepth).setRestitution(0.6),
    spinner,
  );

  // Balls (seed only affects start jitter and a tiny initial push)
  const balls = [];
  const colliderToBall = new Map();
  BALLS.forEach((b, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const jx = (rand() - 0.5) * 0.5, jz = (rand() - 0.5) * 0.5;
    const p = rampToWorld(-1.65 + col * 1.1 + jx, BALL_RADIUS + 0.05, 0.6 + row * 1.1 + jz);
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setCcdEnabled(true)
        .setLinearDamping(P.linDamp).setAngularDamping(P.angDamp)
        .setLinvel((rand() - 0.5) * 0.6, 0, rand() * 0.6),
    );
    const collider = world.createCollider(
      RAPIER.ColliderDesc.ball(BALL_RADIUS).setRestitution(P.ballRestitution).setFriction(P.ballFriction).setDensity(1)
        .setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(40),
      body,
    );
    colliderToBall.set(collider.handle, i);
    balls.push(body);
  });

  const finishWorldZ = rampToWorld(0, 0, FINISH_LOCAL_Z).z;
  const finish = []; // {ball, frame}
  const finished = new Set();
  const frames = [];
  const spin = [];
  const contactEvents = [];
  const leaders = [];
  const maxFrames = MAX_SECONDS * FPS;

  for (let f = 0; f < maxFrames; f++) {
    for (let s = 0; s < STEPS_PER_FRAME; s++) {
      world.step(events);
      events.drainContactForceEvents((e) => {
        const a = colliderToBall.get(e.collider1());
        const b = colliderToBall.get(e.collider2());
        const ball = a ?? b;
        if (ball !== undefined) contactEvents.push({ f, ball, mag: r4(e.totalForceMagnitude()), pair: a !== undefined && b !== undefined });
      });
    }
    // progress & finish
    let leader = -1, leadZ = -Infinity;
    balls.forEach((body, i) => {
      const t = body.translation();
      if (!finished.has(i) && t.z >= finishWorldZ) { finished.add(i); finish.push({ ball: i, frame: f }); }
      if (!finished.has(i) && t.z > leadZ) { leadZ = t.z; leader = i; }
    });
    leaders.push(finish.length > 0 ? finish[0].ball : leader);
    if (record) {
      const row = [];
      for (const body of balls) {
        const t = body.translation(), q = body.rotation();
        row.push(r4(t.x), r4(t.y), r4(t.z), r4(q.x), r4(q.y), r4(q.z), r4(q.w));
      }
      frames.push(row);
      const q = spinner.rotation();
      spin.push([r4(q.x), r4(q.y), r4(q.z), r4(q.w)]);
    }
    if (finished.size === balls.length && f >= (finish[finish.length - 1].frame + FPS * 2)) break;
  }

  const snapshotHash = digest ? await digest(world.takeSnapshot()) : null;
  world.free();
  events.free();

  const result = {
    version: 1, seed, preset, fps: FPS, physicsHz: PHYSICS_HZ,
    frameCount: record ? frames.length : leaders.length,
    balls: BALLS, ballRadius: BALL_RADIUS,
    track: { tiltQ: TILT_Q, ramp: RAMP, pegs: PEGS, spinner: SPINNER, finishLocalZ: FINISH_LOCAL_Z },
    finish, leaders, frames, spin,
    contactEvents: thinEvents(contactEvents),
    snapshotHash,
  };
  result.score = scoreRace(result);
  return result;
}

// Keep the strongest event per ball per 3-frame window (sound design input).
function thinEvents(evts) {
  const best = new Map();
  for (const e of evts) {
    const k = `${e.ball}:${Math.floor(e.f / 3)}`;
    const cur = best.get(k);
    if (!cur || e.mag > cur.mag) best.set(k, e);
  }
  return [...best.values()].sort((a, b) => a.f - b.f || a.ball - b.ball);
}

// Drama score (H003): lead changes, photo-finish margin, everyone finishing.
export function scoreRace(r) {
  let leadChanges = 0;
  for (let i = 1; i < r.leaders.length; i++) if (r.leaders[i] !== r.leaders[i - 1] && r.leaders[i] !== -1) leadChanges++;
  const allFinished = r.finish.length === r.balls.length;
  const margin = r.finish.length >= 2 ? r.finish[1].frame - r.finish[0].frame : Infinity;
  const marginBonus = margin <= 2 ? 6 : margin <= 6 ? 3 : margin <= 15 ? 1 : 0;
  const lateLeadChange = (() => {
    // was the eventual winner behind during the last third before the finish?
    if (!r.finish.length) return false;
    const end = r.finish[0].frame, start = Math.floor(end * 2 / 3);
    for (let f = start; f < end; f++) if (r.leaders[f] !== r.finish[0].ball) return true;
    return false;
  })();
  const total = Math.min(leadChanges, 12) + marginBonus + (lateLeadChange ? 4 : 0) + (allFinished ? 0 : -20);
  return { leadChanges, marginFrames: margin, lateLeadChange, allFinished, total };
}

