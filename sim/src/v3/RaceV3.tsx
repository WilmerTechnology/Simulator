import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { flagTexture } from "./flags";

// Country race: no on-screen text, one continuous camera behind and above the pack.

type V3 = { x: number; y: number; z: number };
type Q = { x: number; y: number; z: number; w: number };
type Static = { shape: "box" | "cyl"; kind: string; pos: V3; rot: Q; half?: V3; halfHeight?: number; radius?: number; section?: number };
export type BakeV3 = {
  seed: number; fps: number; holdFrames: number; frameCount: number;
  countries: { id: string; name: string }[]; ball: { r: number };
  course: {
    origins: V3[]; statics: Static[]; segL: number; end: V3; finishS: number; finishProgress: number;
    u: V3; n: V3; q: Q; gate: { half: V3 }; spinners: { seg: number; s: number; x: number; halfLength: number }[];
    sweeperHalf: V3; sweepers?: { seg: number }[];
  };
  meta?: { id?: string; title?: string; theme?: string };
  finish: { ball: number; frame: number }[];
  progress: number[][]; frames: number[][]; kin: number[][];
  contactEvents: { f: number; ball: number; mag: number; pair: boolean }[];
};

const v = (p: V3) => new THREE.Vector3(p.x, p.y, p.z);
const clampF = (b: BakeV3, f: number) => Math.max(0, Math.min(b.frameCount - 1, f));
const ballPos = (b: BakeV3, f: number, i: number) => { const r = b.frames[clampF(b, f)]; return new THREE.Vector3(r[i * 7], r[i * 7 + 1], r[i * 7 + 2]); };
const P = (b: BakeV3, seg: number, x: number, h: number, s: number) =>
  v(b.course.origins[seg]).add(new THREE.Vector3(x, 0, 0)).addScaledVector(v(b.course.n), h).addScaledVector(v(b.course.u), s);

// Pack framing: unfinished balls within 15 m of the front-most unfinished ball.
const packAt = (b: BakeV3, f: number) => {
  const done = new Set(b.finish.filter((x) => x.frame <= f).map((x) => x.ball));
  const p = b.progress[clampF(b, f)];
  const racing = p.map((_, i) => i).filter((i) => !done.has(i));
  const ids = racing.length ? racing : p.map((_, i) => i);
  const front = Math.max(...ids.map((i) => p[i]));
  const pack = ids.filter((i) => p[i] >= front - 15);
  // centre = midpoint between the front and back of the pack (the mean is biased to the bunch)
  const fi = pack.reduce((a, i) => (p[i] > p[a] ? i : a), pack[0]);
  const bi = pack.reduce((a, i) => (p[i] < p[a] ? i : a), pack[0]);
  const c = ballPos(b, f, fi).add(ballPos(b, f, bi)).multiplyScalar(0.5);
  const spread = p[fi] - p[bi];
  return { c, spread };
};

const cameraAt = (b: BakeV3, f: number) => {
  const u = v(b.course.u), n = v(b.course.n);
  // Smooth over the previous 20 frames (pure function of f -> safe for parallel rendering).
  const acc = new THREE.Vector3(); let spread = 0, k = 0;
  for (let i = Math.max(0, f - 19); i <= f; i++) { const pk = packAt(b, i); acc.add(pk.c); spread += pk.spread; k++; }
  const focus = acc.divideScalar(k);
  const dist = Math.min(19, Math.max(11, 10 + (spread / k) * 0.6));
  focus.x *= 0.4;
  // high chase angle: whole pack in frame, centred vertically
  return { pos: focus.clone().addScaledVector(u, -dist * 0.62).addScaledVector(n, dist * 0.95), look: focus.clone().addScaledVector(u, 0.8), focus };
};

const CameraRig: React.FC<{ b: BakeV3; f: number }> = ({ b, f }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const c = cameraAt(b, f);
    camera.position.copy(c.pos);
    camera.lookAt(c.look);
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  }, [b, f, camera]);
  return null;
};

const Lighting: React.FC<{ b: BakeV3; f: number }> = ({ b, f }) => {
  const { gl, scene } = useThree();
  const key = useRef<THREE.DirectionalLight>(null);
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    pm.dispose();
  }, [gl, scene]);
  const target = cameraAt(b, f).focus;
  const th = themeOf(b);
  useLayoutEffect(() => {
    const l = key.current; if (!l) return;
    l.position.copy(target.clone().add(new THREE.Vector3(6, 16, -4)));
    l.target.position.copy(target);
    l.target.updateMatrixWorld();
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = -12; c.right = 12; c.top = 14; c.bottom = -14; c.near = 1; c.far = 60; c.updateProjectionMatrix();
  });
  return (
    <>
      <hemisphereLight args={th.hemi} />
      <directionalLight ref={key} castShadow intensity={th.keyI} color={th.key} shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004} />
      <directionalLight position={[-12, 10, -20]} intensity={0.5} color="#bcd4ff" />
      <fog attach="fog" args={[th.fog, 40, 110]} />
    </>
  );
};

type Theme = { floor: [string, string, string]; peg: string; bumper: string; spinner: string; sweeper: string; gate: string; divider: string;
  sky: [string, string, string]; fog: string; hemi: [string, string, number]; key: string; keyI: number };
const THEMES: Record<string, Theme> = {
  classic: { floor: ["#cdb894", "#b9c6d4", "#d9d4ca"], peg: "#c7ccd4", bumper: "#d94b3b", spinner: "#e07a2f", sweeper: "#3d7bd9", gate: "#e8c547", divider: "#ffffff", sky: ["#6fb2ff", "#b9dcff", "#eef6ff"], fog: "#dbe9f7", hemi: ["#dcecff", "#8a7a66", 0.75], key: "#fff3e0", keyI: 2.2 },
  alpine: { floor: ["#e9eef5", "#d3deea", "#f4f6f9"], peg: "#9aa7b8", bumper: "#d23c3c", spinner: "#e4572e", sweeper: "#2f6fd6", gate: "#f0c419", divider: "#ffffff", sky: ["#5aa2f0", "#bcdcff", "#f2f8ff"], fog: "#e6f0fb", hemi: ["#e8f2ff", "#7c8796", 0.75], key: "#ffffff", keyI: 2.1 },
  snow: { floor: ["#f5f7fa", "#e1e8f0", "#f8fafc"], peg: "#8fa3ba", bumper: "#1d4e89", spinner: "#c0392b", sweeper: "#2e86ab", gate: "#f4d35e", divider: "#ffffff", sky: ["#3f6fa6", "#9fbfe0", "#eaf2fb"], fog: "#dfe9f4", hemi: ["#eef4ff", "#6d7c8f", 0.8], key: "#eef4ff", keyI: 1.9 },
  savanna: { floor: ["#d9b98a", "#c99f6b", "#e3cfa8"], peg: "#8b6b4a", bumper: "#c8553d", spinner: "#e0a030", sweeper: "#6b8f3a", gate: "#f2d06b", divider: "#fff3df", sky: ["#f2a65a", "#f7d9a6", "#fff3df"], fog: "#f6e2c2", hemi: ["#ffe9c7", "#8a6a4a", 0.85], key: "#ffd9a0", keyI: 2.3 },
  sunset: { floor: ["#e8c8b8", "#c9b6d6", "#efd9cc"], peg: "#9d8cab", bumper: "#e05d6f", spinner: "#ff9f1c", sweeper: "#5b3f8c", gate: "#ffd166", divider: "#ffffff", sky: ["#5b3f8c", "#e0789a", "#ffd2a1"], fog: "#f2c6b0", hemi: ["#ffd6c2", "#4a3a5a", 0.7], key: "#ffb77a", keyI: 2.4 },
  meadow: { floor: ["#cfe3b4", "#b9d3a0", "#e2efd2"], peg: "#8d99ae", bumper: "#e76f51", spinner: "#f4a261", sweeper: "#2a9d8f", gate: "#e9c46a", divider: "#ffffff", sky: ["#59b7ff", "#bfe6ff", "#f1fbff"], fog: "#e3f2e9", hemi: ["#eaf7ff", "#6f8a5a", 0.8], key: "#fff6e0", keyI: 2.2 },
  slate: { floor: ["#c7ccd4", "#aeb6c2", "#d5d9df"], peg: "#7d8796", bumper: "#ffb703", spinner: "#fb8500", sweeper: "#219ebc", gate: "#ffd166", divider: "#edf2f4", sky: ["#2e3a4f", "#6c7a93", "#c3cbd8"], fog: "#9aa6b8", hemi: ["#d6deea", "#3d4656", 0.8], key: "#fff1dc", keyI: 2.5 },
};
const themeOf = (b: BakeV3): Theme => THEMES[b.meta?.theme ?? "classic"] ?? THEMES.classic;
const StaticMesh: React.FC<{ s: Static; th: Theme }> = ({ s, th }) => {
  const quat = new THREE.Quaternion(s.rot.x, s.rot.y, s.rot.z, s.rot.w);
  const pos: [number, number, number] = [s.pos.x, s.pos.y, s.pos.z];
  if (s.shape === "cyl") {
    const bumper = s.kind === "bumper";
    return (
      <mesh position={pos} quaternion={quat} castShadow receiveShadow>
        <cylinderGeometry args={[s.radius!, s.radius!, s.halfHeight! * 2, 24]} />
        <meshStandardMaterial color={bumper ? th.bumper : th.peg} metalness={bumper ? 0.1 : 0.6} roughness={0.35} />
      </mesh>
    );
  }
  const h = s.half!;
  const geo = <boxGeometry args={[h.x * 2, h.y * 2, h.z * 2]} />;
  if (s.kind === "wall") return <mesh position={pos} quaternion={quat}>{geo}<meshPhysicalMaterial color="#cfe6ff" transparent opacity={0.18} roughness={0.05} clearcoat={1} depthWrite={false} /></mesh>;
  if (s.kind === "divider") return <mesh position={pos} quaternion={quat} castShadow receiveShadow>{geo}<meshStandardMaterial color={th.divider} roughness={0.4} /></mesh>;
  return <mesh position={pos} quaternion={quat} receiveShadow>{geo}<meshStandardMaterial color={th.floor[Math.min(s.section ?? 2, 2)]} roughness={0.6} /></mesh>;
};

const Course: React.FC<{ b: BakeV3; f: number }> = ({ b, f }) => {
  const k = b.kin[clampF(b, f)];
  const q = new THREE.Quaternion(b.course.q.x, b.course.q.y, b.course.q.z, b.course.q.w);
  const th = themeOf(b);
  const statics = useMemo(() => b.course.statics.map((s, i) => <StaticMesh key={i} s={s} th={th} />), [b, th]);
  const nSpin = b.course.spinners.length;
  const nSweep = b.course.sweepers?.length ?? 2;
  const last = b.course.origins.length - 1;
  return (
    <group>
      {statics}
      <mesh position={[k[0], k[1], k[2]]} quaternion={q} castShadow>
        <boxGeometry args={[b.course.gate.half.x * 2, b.course.gate.half.y * 2, b.course.gate.half.z * 2]} />
        <meshStandardMaterial color={th.gate} roughness={0.45} />
      </mesh>
      {b.course.spinners.map((sp, i) => (
        <mesh key={i} position={P(b, sp.seg, sp.x, 0.4, sp.s).toArray()} quaternion={new THREE.Quaternion(k[3 + i * 4], k[4 + i * 4], k[5 + i * 4], k[6 + i * 4])} castShadow>
          <boxGeometry args={[sp.halfLength * 2, 0.7, 0.36]} />
          <meshStandardMaterial color={th.spinner} roughness={0.4} metalness={0.2} />
        </mesh>
      ))}
      {Array.from({ length: nSweep }, (_, i) => 3 + nSpin * 4 + i * 3).map((o, i) => (
        <mesh key={`sw${i}`} position={[k[o], k[o + 1], k[o + 2]]} quaternion={q} castShadow>
          <boxGeometry args={[b.course.sweeperHalf.x * 2, b.course.sweeperHalf.y * 2, b.course.sweeperHalf.z * 2]} />
          <meshStandardMaterial color={th.sweeper} roughness={0.4} />
        </mesh>
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={`f${i}`} position={P(b, last, -3.75 + i * 0.5, 0.012, b.course.finishS).toArray()} quaternion={q} receiveShadow>
          <boxGeometry args={[0.5, 0.02, 0.6]} />
          <meshStandardMaterial color={i % 2 ? "#111" : "#fff"} />
        </mesh>
      ))}
    </group>
  );
};

const Balls: React.FC<{ b: BakeV3; f: number }> = ({ b, f }) => {
  const row = b.frames[clampF(b, f)];
  const textures = useMemo(() => b.countries.map((c) => flagTexture(c.id)), [b]);
  return (
    <group>
      {b.countries.map((c, i) => (
        <mesh key={c.id} castShadow position={[row[i * 7], row[i * 7 + 1], row[i * 7 + 2]]} quaternion={new THREE.Quaternion(row[i * 7 + 3], row[i * 7 + 4], row[i * 7 + 5], row[i * 7 + 6])}>
          <sphereGeometry args={[b.ball.r, 48, 32]} />
          <meshPhysicalMaterial map={textures[i]} roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.2} />
        </mesh>
      ))}
    </group>
  );
};

const Sounds: React.FC<{ b: BakeV3 }> = ({ b }) => {
  const picked = useMemo(() => {
    const evts = b.contactEvents.filter((e) => e.f >= b.holdFrames);
    const top = [...evts].sort((a, c) => c.mag - a.mag).slice(0, 160);
    const max = top[0]?.mag ?? 1;
    return top.map((e) => ({ ...e, vol: 0.15 + 0.6 * Math.sqrt(e.mag / max) }));
  }, [b]);
  return (
    <>
      <Sequence from={b.holdFrames} durationInFrames={15} layout="none"><Audio src={staticFile("sfx/clunk.wav")} volume={0.7} /></Sequence>
      {picked.map((e, k) => (
        <Sequence key={k} from={e.f} durationInFrames={8} layout="none"><Audio src={staticFile(e.pair ? "sfx/clack.wav" : "sfx/tick.wav")} volume={e.vol} /></Sequence>
      ))}
      {b.finish[0] && <Sequence from={b.finish[0].frame} durationInFrames={36} layout="none"><Audio src={staticFile("sfx/ding.wav")} volume={0.55} /></Sequence>}
    </>
  );
};

export const RaceV3: React.FC<{ bake: BakeV3 | null; episode?: string }> = ({ bake: b }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (!b) return <AbsoluteFill style={{ background: "#111" }} />;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${themeOf(b).sky[0]} 0%, ${themeOf(b).sky[1]} 50%, ${themeOf(b).sky[2]} 100%)` }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 52, near: 0.1, far: 250 }}>
        <Lighting b={b} f={f} />
        <CameraRig b={b} f={f} />
        <Course b={b} f={f} />
        <Balls b={b} f={f} />
      </ThreeCanvas>
      <Sounds b={b} />
    </AbsoluteFill>
  );
};
