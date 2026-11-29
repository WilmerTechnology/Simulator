import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// ---------- Types ----------------------------------------------------------------------
type V3 = { x: number; y: number; z: number };
type Q = { x: number; y: number; z: number; w: number };
type Seg = { O: V3; dir: number; L: number; u: V3; n: V3; q: Q };
type Static = { shape: "box" | "cyl"; kind: string; pos: V3; rot: Q; half?: V3; halfHeight?: number; radius?: number; section?: number };
type BallType = { name: string; r: number; density: number; rest: number; fric: number; look: { color: string; style: string } };
export type BakeV2 = {
  seed: number; fps: number; countdownFrames: number; frameCount: number;
  balls: BallType[]; slotOf: number[];
  course: {
    segs: Seg[]; statics: Static[]; drops: V3[]; offsets: number[]; total: number;
    finishProgress: number; finishS: number; E3: V3;
    gate: { s: number; half: V3 }; spinners: { s: number; x: number; halfLength: number }[];
    sweeper: { s: number; half: V3 };
  };
  finish: { ball: number; frame: number }[];
  progress: number[][]; frames: number[][]; kin: number[][];
  contactEvents: { f: number; ball: number; mag: number; pair: boolean }[];
};
export type V2Props = { bake: BakeV2 | null; timeMap: number[] };

// ---------- Helpers (all pure functions of the sim frame) ------------------------------
const v = (p: V3) => new THREE.Vector3(p.x, p.y, p.z);
const P = (g: Seg, x: number, h: number, s: number) => v(g.O).add(new THREE.Vector3(x, 0, 0)).addScaledVector(v(g.n), h).addScaledVector(v(g.u), s);
const clampF = (b: BakeV2, f: number) => Math.max(0, Math.min(b.frameCount - 1, f));
const ballPos = (b: BakeV2, f: number, i: number) => { const r = b.frames[clampF(b, f)]; return new THREE.Vector3(r[i * 7], r[i * 7 + 1], r[i * 7 + 2]); };
const winnerOf = (b: BakeV2) => b.finish[0];
export const leaderAt = (b: BakeV2, f: number) => {
  const done = b.finish.filter((x) => x.frame <= f);
  if (done.length) return done[0].ball;
  const p = b.progress[clampF(b, f)];
  let best = 0;
  for (let i = 1; i < p.length; i++) if (p[i] > p[best]) best = i;
  return best;
};
const frontProgress = (b: BakeV2, f: number) => Math.max(...b.progress[clampF(b, f)]);
const segIndexForProgress = (b: BakeV2, p: number) => (p >= b.course.offsets[2] ? 2 : p >= b.course.offsets[1] ? 1 : 0);
const standings = (b: BakeV2, f: number) => {
  const done = b.finish.filter((x) => x.frame <= f).map((x) => x.ball);
  const p = b.progress[clampF(b, f)];
  const rest = b.balls.map((_, i) => i).filter((i) => !done.includes(i)).sort((a, c) => p[c] - p[a]);
  return [...done, ...rest];
};
const firstFrameAtProgress = (b: BakeV2, p: number) => { for (let f = 0; f < b.frameCount; f++) if (frontProgress(b, f) >= p) return f; return Infinity; };
const focus = (b: BakeV2, f: number) => {
  const acc = new THREE.Vector3(); let n = 0;
  for (let k = Math.max(b.countdownFrames, f - 9); k <= f; k++) { acc.add(ballPos(b, k, leaderAt(b, k))); n++; }
  return n ? acc.divideScalar(n) : ballPos(b, f, leaderAt(b, f));
};

// ---------- Camera shots ------------------------------------------------------------------
type Shot = { name: string; pos: THREE.Vector3; look: THREE.Vector3; fov: number };
export const shotAt = (b: BakeV2, f: number): Shot => {
  const [g1, g2, g3] = b.course.segs;
  const cd = b.countdownFrames;
  const win = winnerOf(b);
  if (f < 60) {
    const t = f / 60;
    return { name: "intro", pos: P(g1, -3 + 6 * t, 2.4, 7.4), look: P(g1, 0, 1.9, 1.9), fov: 50 };
  }
  if (f < cd) {
    const t = (f - 60) / (cd - 60);
    return { name: "countdown", pos: P(g1, 0, 6 - 1.6 * t, 8.2 - 0.8 * t), look: P(g1, 0, 2.2, 2.0), fov: 52 };
  }
  if (win && f >= win.frame + 22) {
    const W = ballPos(b, f, win.ball);
    const a = (f - win.frame) * 0.035;
    return { name: "winner", pos: W.clone().add(new THREE.Vector3(Math.sin(a) * 4.6, 2.6, -Math.cos(a) * 4.6)), look: W.clone().add(new THREE.Vector3(0, 0.3, 0)), fov: 45 };
  }
  const fp = frontProgress(b, f);
  if (fp >= b.course.finishProgress - 5) {
    return { name: "finish", pos: P(g3, 3.8, 7.5, b.course.finishS - 9.5), look: P(g3, 0, 0, b.course.finishS - 1), fov: 50 };
  }
  const F = focus(b, f);
  const [o1, o2] = [b.course.offsets[1], b.course.offsets[2]];
  if (fp < 7) return { name: "chase", pos: F.clone().addScaledVector(v(g1.u), -7.5).addScaledVector(v(g1.n), 4.8), look: F.clone().addScaledVector(v(g1.u), 3), fov: 55 };
  if (fp < o1 - 1.5) return { name: "overhead", pos: new THREE.Vector3(F.x * 0.5, 0, 0).add(F.clone().setX(0)).addScaledVector(v(g1.n), 11).addScaledVector(v(g1.u), -2.5), look: F.clone().addScaledVector(v(g1.u), 2), fov: 55 };
  if (fp < o1 + 2.5) { const D = v(b.course.drops[0]); return { name: "drop1", pos: D.clone().add(new THREE.Vector3(10, 1.5, -1)), look: D.clone().add(new THREE.Vector3(0, -0.3, -0.5)), fov: 50 }; }
  if (fp < o2 - 2) return { name: "headon", pos: F.clone().addScaledVector(v(g2.u), 7.5).addScaledVector(v(g2.n), 3.4).setX(F.x * 0.3), look: F.clone().addScaledVector(v(g2.u), -1.5), fov: 55 };
  if (fp < o2 + 2.5) { const D = v(b.course.drops[1]); return { name: "drop2", pos: D.clone().add(new THREE.Vector3(-10, 1.5, 1)), look: D.clone().add(new THREE.Vector3(0, -0.3, 0.5)), fov: 50 }; }
  return { name: "lowchase", pos: F.clone().addScaledVector(v(g3.u), -5.5).addScaledVector(v(g3.n), 2.2).setX(F.x * 0.5 + 1.2), look: F.clone().addScaledVector(v(g3.u), 4), fov: 58 };
};

const CameraRig: React.FC<{ b: BakeV2; f: number }> = ({ b, f }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const s = shotAt(b, f);
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.copy(s.pos);
    cam.fov = s.fov;
    cam.lookAt(s.look);
    cam.updateProjectionMatrix();
  }, [b, f, camera]);
  return null;
};

// ---------- Lighting ------------------------------------------------------------------------
const Lighting: React.FC<{ b: BakeV2; f: number }> = ({ b, f }) => {
  const { gl, scene } = useThree();
  const key = useRef<THREE.DirectionalLight>(null);
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.6;
    pm.dispose();
  }, [gl, scene]);
  const target = f < b.countdownFrames ? P(b.course.segs[0], 0, 0, 2) : focus(b, f);
  useLayoutEffect(() => {
    const l = key.current; if (!l) return;
    l.position.copy(target.clone().add(new THREE.Vector3(7, 16, -5)));
    l.target.position.copy(target);
    l.target.updateMatrixWorld();
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.near = 1; c.far = 60; c.updateProjectionMatrix();
  });
  return (
    <>
      <hemisphereLight args={["#cfe8ff", "#7a6a5a", 1.1]} />
      <directionalLight ref={key} castShadow intensity={2.6} color="#fff4e0" shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004} />
      <directionalLight position={[-10, 8, 20]} intensity={0.7} color="#a9c8ff" />
      <fog attach="fog" args={["#d8ecff", 35, 95]} />
    </>
  );
};

// ---------- Course ----------------------------------------------------------------------------
const SECTION_COLORS = ["#e7e3ff", "#d9f5ea", "#ffe8d6", "#eef2f7"];
const StaticMesh: React.FC<{ s: Static }> = ({ s }) => {
  const quat = new THREE.Quaternion(s.rot.x, s.rot.y, s.rot.z, s.rot.w);
  const pos: [number, number, number] = [s.pos.x, s.pos.y, s.pos.z];
  if (s.shape === "cyl") {
    const isBumper = s.kind === "bumper";
    return (
      <mesh position={pos} quaternion={quat} castShadow receiveShadow>
        <cylinderGeometry args={[s.radius!, s.radius!, s.halfHeight! * 2, 28]} />
        <meshStandardMaterial color={isBumper ? "#ff8a00" : "#ff2e88"} emissive={isBumper ? "#ff5a00" : "#000000"} emissiveIntensity={isBumper ? 0.6 : 0} metalness={0.3} roughness={0.3} />
      </mesh>
    );
  }
  const h = s.half!;
  const geo = <boxGeometry args={[h.x * 2, h.y * 2, h.z * 2]} />;
  if (s.kind === "wall" || s.kind === "dropwall")
    return <mesh position={pos} quaternion={quat}>{geo}<meshPhysicalMaterial color="#a8d8ff" transparent opacity={s.kind === "dropwall" ? 0.35 : 0.22} roughness={0.05} metalness={0} clearcoat={1} depthWrite={false} /></mesh>;
  if (s.kind === "divider") return <mesh position={pos} quaternion={quat} castShadow receiveShadow>{geo}<meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>;
  return <mesh position={pos} quaternion={quat} receiveShadow>{geo}<meshStandardMaterial color={SECTION_COLORS[s.section ?? 3]} roughness={0.55} /></mesh>;
};

const Course: React.FC<{ b: BakeV2; f: number }> = ({ b, f }) => {
  const [g1, g2, g3] = b.course.segs;
  const k = b.kin[clampF(b, f)];
  const q = (g: Seg) => new THREE.Quaternion(g.q.x, g.q.y, g.q.z, g.q.w);
  const statics = useMemo(() => b.course.statics.map((s, i) => <StaticMesh key={i} s={s} />), [b]);
  return (
    <group>
      {statics}
      {/* gate */}
      <mesh position={[k[0], k[1], k[2]]} quaternion={q(g1)} castShadow>
        <boxGeometry args={[b.course.gate.half.x * 2, b.course.gate.half.y * 2, b.course.gate.half.z * 2]} />
        <meshStandardMaterial color="#ffd400" emissive="#ffb000" emissiveIntensity={0.35} roughness={0.4} />
      </mesh>
      {/* spinners */}
      {b.course.spinners.map((sp, i) => (
        <mesh key={i} position={P(g2, sp.x, 0.4, sp.s).toArray()} quaternion={new THREE.Quaternion(k[3 + i * 4], k[4 + i * 4], k[5 + i * 4], k[6 + i * 4])} castShadow>
          <boxGeometry args={[sp.halfLength * 2, 0.7, 0.36]} />
          <meshStandardMaterial color={i ? "#ff4d4d" : "#ff7a1a"} metalness={0.4} roughness={0.3} />
        </mesh>
      ))}
      {/* sweeper */}
      <mesh position={[k[11], k[12], k[13]]} quaternion={q(g3)} castShadow>
        <boxGeometry args={[b.course.sweeper.half.x * 2, b.course.sweeper.half.y * 2, b.course.sweeper.half.z * 2]} />
        <meshStandardMaterial color="#8b5cf6" emissive="#6d28d9" emissiveIntensity={0.4} />
      </mesh>
      {/* finish line tiles */}
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={`f${i}`} position={P(g3, -3.75 + i * 0.5, 0.012, b.course.finishS).toArray()} quaternion={q(g3)} receiveShadow>
          <boxGeometry args={[0.5, 0.02, 0.6]} />
          <meshStandardMaterial color={i % 2 ? "#111" : "#fff"} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- Balls -------------------------------------------------------------------------------
const BallMaterial: React.FC<{ t: BallType }> = ({ t }) => {
  const c = t.look.color;
  switch (t.look.style) {
    case "metal": return <meshStandardMaterial color={c} metalness={1} roughness={0.15} />;
    case "gold": return <meshStandardMaterial color={c} metalness={1} roughness={0.22} />;
    case "glass": return <meshPhysicalMaterial color={c} transparent opacity={0.55} roughness={0.02} clearcoat={1} metalness={0} />;
    case "wood": return <meshStandardMaterial color={c} roughness={0.85} />;
    case "stone": return <meshStandardMaterial color={c} roughness={0.95} flatShading />;
    case "neon": return <meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.4} roughness={0.3} />;
    default: return <meshStandardMaterial color={c} roughness={0.55} />;
  }
};
const Balls: React.FC<{ b: BakeV2; f: number }> = ({ b, f }) => {
  const row = b.frames[clampF(b, f)];
  return (
    <group>
      {b.balls.map((t, i) => (
        <group key={i} position={[row[i * 7], row[i * 7 + 1], row[i * 7 + 2]]} quaternion={new THREE.Quaternion(row[i * 7 + 3], row[i * 7 + 4], row[i * 7 + 5], row[i * 7 + 6])}>
          <mesh castShadow>
            <sphereGeometry args={[t.r, t.look.style === "stone" ? 10 : 40, t.look.style === "stone" ? 8 : 40]} />
            <BallMaterial t={t} />
          </mesh>
          {t.look.style !== "glass" && (
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[t.r * 0.995, t.r * 0.11, 8, 48]} />
              <meshStandardMaterial color={t.look.style === "wood" || t.look.style === "gold" ? "#5a3412" : "#ffffff"} roughness={0.5} />
            </mesh>
          )}
          {t.look.style === "neon" && <pointLight color={t.look.color} intensity={6} distance={4} />}
        </group>
      ))}
    </group>
  );
};

// ---------- Overlay ------------------------------------------------------------------------------
const font = "Inter, 'Arial Black', Arial, sans-serif";
const mass = (t: BallType) => t.density * t.r ** 3;
const Bar: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 18, fontWeight: 800, opacity: 0.95 }}>
    <span style={{ width: 70 }}>{label}</span>
    <div style={{ flex: 1, height: 10, background: "rgba(255,255,255,.25)", borderRadius: 5 }}>
      <div style={{ width: `${Math.round(Math.max(0.08, Math.min(1, value)) * 100)}%`, height: 10, background: color, borderRadius: 5 }} />
    </div>
  </div>
);

const PickCards: React.FC<{ b: BakeV2; out: number }> = ({ b, out }) => {
  const maxM = Math.max(...b.balls.map(mass));
  return (
    <div style={{ position: "absolute", top: 330, left: 50, right: 50, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      {b.balls.map((t, i) => {
        const pop = spring({ frame: out - 4 - i * 3, fps: 30, config: { damping: 12 } });
        return (
          <div key={i} style={{ transform: `scale(${pop})`, background: "rgba(10,14,30,.62)", border: `3px solid ${t.look.color}`, borderRadius: 18, padding: "12px 14px", color: "white" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 28, fontWeight: 900 }}>
              <span style={{ width: 26, height: 26, borderRadius: 13, background: t.look.color, boxShadow: `0 0 12px ${t.look.color}` }} />
              {t.name.toUpperCase()}
            </div>
            <div style={{ marginTop: 8, display: "grid", gap: 5 }}>
              <Bar label="WEIGHT" value={mass(t) / maxM} color="#ffb020" />
              <Bar label="BOUNCE" value={t.rest / 0.9} color="#22d3ee" />
              <Bar label="SIZE" value={t.r / 0.55} color="#a78bfa" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const SECTIONS = [
  { at: 6, text: "PEG FOREST" }, { at: 23.5, text: "THE DROP!" }, { at: 27, text: "SPINNER ALLEY" },
  { at: 47.5, text: "DROP #2!" }, { at: 50, text: "THE SWEEPER" }, { at: 55, text: "PICK A LANE" }, { at: 63, text: "FINAL STRETCH" },
];

const Overlay: React.FC<{ b: BakeV2; out: number; f: number; slowmo: boolean }> = ({ b, out, f, slowmo }) => {
  const cd = b.countdownFrames;
  const win = winnerOf(b);
  const banner = useMemo(() => SECTIONS.map((s) => ({ ...s, frame: firstFrameAtProgress(b, s.at) })), [b]);
  const active = banner.filter((s) => f >= s.frame && f < s.frame + 30).pop();
  const shadow = "0 4px 0 rgba(0,0,0,.35), 0 8px 24px rgba(0,0,0,.45)";
  if (f < cd) {
    const n = f < 60 ? null : f < 80 ? 3 : f < 100 ? 2 : 1;
    const local = f < 60 ? 0 : (f - 60) % 20;
    return (
      <AbsoluteFill style={{ fontFamily: font, color: "white" }}>
        <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", fontSize: 88, fontWeight: 900, textShadow: shadow, letterSpacing: 1 }}>PICK YOUR BALL!</div>
        <div style={{ position: "absolute", top: 262, width: "100%", textAlign: "center", fontSize: 34, fontWeight: 800, textShadow: shadow, opacity: 0.95 }}>Comment your pick before the gate drops</div>
        <PickCards b={b} out={out} />
        {n && (
          <div style={{ position: "absolute", top: 930, width: "100%", textAlign: "center", fontSize: 260, fontWeight: 900, color: "#ffd400", textShadow: shadow, transform: `scale(${interpolate(local, [0, 6, 20], [1.6, 1, 0.9], { extrapolateRight: "clamp" })})`, opacity: interpolate(local, [0, 3, 17, 20], [0, 1, 1, 0.2]) }}>{n}</div>
        )}
      </AbsoluteFill>
    );
  }
  const order = standings(b, f);
  const t = Math.max(0, (Math.min(f, win ? win.frame : f) - cd) / b.fps);
  const goOpacity = interpolate(f - cd, [0, 4, 18, 24], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const showWin = win && f >= win.frame + 8;
  const photo = b.finish.length > 1 && b.finish[1].frame - b.finish[0].frame <= 3;
  return (
    <AbsoluteFill style={{ fontFamily: font, color: "white" }}>
      <div style={{ position: "absolute", top: 160, left: 50, background: "rgba(10,14,30,.55)", borderRadius: 20, padding: "12px 18px" }}>
        {order.map((i, pos) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 30, fontWeight: 800, lineHeight: "42px" }}>
            <span style={{ width: 30, opacity: 0.75 }}>{pos + 1}</span>
            <span style={{ width: 22, height: 22, borderRadius: 11, background: b.balls[i].look.color, border: "2px solid white" }} />
            <span>{b.balls[i].name}</span>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", top: 160, right: 210, fontSize: 52, fontWeight: 900, fontVariantNumeric: "tabular-nums", textShadow: shadow }}>{t.toFixed(1)}s</div>
      <div style={{ position: "absolute", top: 860, width: "100%", textAlign: "center", fontSize: 230, fontWeight: 900, color: "#39ff88", textShadow: shadow, opacity: goOpacity }}>GO!</div>
      {active && !showWin && (
        <div style={{ position: "absolute", top: 1010, width: "100%", textAlign: "center" }}>
          <span style={{ display: "inline-block", fontSize: 64, fontWeight: 900, padding: "8px 28px", background: "rgba(10,14,30,.6)", borderRadius: 18, textShadow: shadow, transform: `scale(${spring({ frame: f - active.frame, fps: 30, config: { damping: 14 } })})` }}>{active.text}</span>
        </div>
      )}
      {slowmo && <div style={{ position: "absolute", top: 760, width: "100%", textAlign: "center", fontSize: 54, fontWeight: 900, color: "#ffd400", textShadow: shadow }}>{photo ? "PHOTO FINISH!" : "SLOW-MO"}</div>}
      {showWin && (
        <div style={{ position: "absolute", top: 880, width: "100%", textAlign: "center", transform: `scale(${spring({ frame: f - win.frame - 8, fps: 30, config: { damping: 10 } })})` }}>
          <div style={{ fontSize: 132, fontWeight: 900, textShadow: `0 6px 0 ${b.balls[win.ball].look.color}, 0 12px 30px rgba(0,0,0,.6)` }}>{b.balls[win.ball].name.toUpperCase()} WINS!</div>
          <div style={{ fontSize: 42, fontWeight: 800, textShadow: shadow, marginTop: 10 }}>Did you pick {b.balls[win.ball].name}? Tell us below</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Sound ------------------------------------------------------------------------------
const Sounds: React.FC<{ b: BakeV2; timeMap: number[] }> = ({ b, timeMap }) => {
  const outFrameOf = (simF: number) => { const i = timeMap.findIndex((s) => s >= simF); return i < 0 ? timeMap.length - 1 : i; };
  const cd = b.countdownFrames;
  const picked = useMemo(() => {
    const evts = b.contactEvents.filter((e) => e.f >= cd);
    const top = [...evts].sort((a, c) => c.mag - a.mag).slice(0, 80);
    const max = top[0]?.mag ?? 1;
    return top.map((e) => ({ ...e, vol: 0.2 + 0.7 * Math.sqrt(e.mag / max) }));
  }, [b, cd]);
  const sfx = (e: { ball: number; pair: boolean }) => {
    const style = b.balls[e.ball].look.style;
    if (style === "metal" || style === "gold") return "sfx/clang.wav";
    return e.pair ? "sfx/clack.wav" : "sfx/tick.wav";
  };
  const one = (key: string, simF: number, src: string, volume: number, dur = 20) => (
    <Sequence key={key} from={outFrameOf(simF)} durationInFrames={dur} layout="none"><Audio src={staticFile(src)} volume={volume} /></Sequence>
  );
  return (
    <>
      {[60, 80, 100].map((f) => one(`b${f}`, f, "sfx/beep.wav", 0.8))}
      {one("go", cd, "sfx/go.wav", 0.85, 30)}
      {one("gate", cd, "sfx/clunk.wav", 0.9)}
      {picked.map((e, k) => one(`e${k}`, e.f, sfx(e), e.vol, 12))}
      {b.finish[0] && one("ding", b.finish[0].frame, "sfx/ding.wav", 0.9, 40)}
    </>
  );
};

// ---------- Root component -----------------------------------------------------------------------
export const RaceV2: React.FC<V2Props> = ({ bake: b, timeMap }) => {
  const out = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (!b) return <AbsoluteFill style={{ background: "#111" }} />;
  const f = timeMap[Math.min(out, timeMap.length - 1)];
  const slowmo = out > 0 && timeMap[out] === timeMap[out - 1] || (out + 1 < timeMap.length && timeMap[out + 1] === timeMap[out]);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #4ea1ff 0%, #9fd0ff 45%, #e8f4ff 100%)" }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 55, near: 0.1, far: 220 }}>
        <Lighting b={b} f={f} />
        <CameraRig b={b} f={f} />
        <Course b={b} f={f} />
        <Balls b={b} f={f} />
      </ThreeCanvas>
      <Overlay b={b} out={out} f={f} slowmo={slowmo} />
      <Sounds b={b} timeMap={timeMap} />
    </AbsoluteFill>
  );
};
