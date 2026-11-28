import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export type Bake = {
  seed: number; fps: number; frameCount: number; ballRadius: number;
  balls: { name: string; color: string }[];
  track: {
    tiltQ: { x: number; y: number; z: number; w: number };
    ramp: { halfWidth: number; halfThick: number; length: number };
    pegs: { x: number; z: number }[];
    spinner: { localZ: number; halfLength: number; halfHeight: number; halfDepth: number };
    finishLocalZ: number;
  };
  frames: number[][]; spin: number[][];
  finish: { ball: number; frame: number }[];
  contactEvents: { f: number; ball: number; mag: number; pair: boolean }[];
};

// Same literals as scripts/sim-core.mjs (18-degree ramp)
const COS = 0.9510565163, SIN = 0.3090169944;
const toWorld = (x: number, y: number, z: number): [number, number, number] => [x, y * COS - z * SIN, y * SIN + z * COS];

// Every visual value is a pure function of the frame number -> safe for parallel, out-of-order rendering.
const ballPos = (bake: Bake, f: number, i: number) => {
  const row = bake.frames[Math.min(f, bake.frames.length - 1)];
  return new THREE.Vector3(row[i * 7], row[i * 7 + 1], row[i * 7 + 2]);
};

const standings = (bake: Bake, f: number) => {
  const done = bake.finish.filter((x) => x.frame <= f).map((x) => x.ball);
  const rest = bake.balls.map((_, i) => i).filter((i) => !done.includes(i))
    .sort((a, b) => ballPos(bake, f, b).z - ballPos(bake, f, a).z);
  return [...done, ...rest];
};

// Chase-cam target: smoothed mean of the leading UNFINISHED balls over the previous 12 frames
// (finished balls roll off into the run-out and would drag the camera away — PoC v1 finding).
const chaseFocus = (bake: Bake, f: number) => {
  const acc = new THREE.Vector3();
  let n = 0;
  for (let k = Math.max(0, f - 12); k <= f; k++) {
    const done = new Set(bake.finish.filter((x) => x.frame <= k).map((x) => x.ball));
    const racing = standings(bake, k).filter((i) => !done.has(i)).slice(0, 3);
    for (const i of racing) { acc.add(ballPos(bake, k, i)); n++; }
  }
  return n ? acc.divideScalar(n) : null;
};

// Finish-cam: fixed shot of the finish line, blended in over 12 frames before the winner arrives.
const finishCam = (bake: Bake) => {
  const L = bake.track.finishLocalZ;
  return { pos: new THREE.Vector3(...toWorld(3.5, 10, L - 12)), look: new THREE.Vector3(...toWorld(0, 0, L - 1)) };
};

const CameraRig: React.FC<{ bake: Bake; frame: number }> = ({ bake, frame }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const winF = bake.finish[0]?.frame ?? Infinity;
    const blend = interpolate(frame, [winF - 24, winF - 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const t = chaseFocus(bake, Math.min(frame, winF - 12)) ?? finishCam(bake).look;
    const chasePos = new THREE.Vector3(t.x * 0.4, t.y + 7.5, t.z - 9);
    const chaseLook = new THREE.Vector3(t.x * 0.6, t.y - 0.5, t.z + 3.5);
    const fc = finishCam(bake);
    camera.position.copy(chasePos.lerp(fc.pos, blend));
    camera.lookAt(chaseLook.lerp(fc.look, blend));
    camera.updateProjectionMatrix();
  }, [bake, frame, camera]);
  return null;
};

const Track: React.FC<{ bake: Bake; frame: number }> = ({ bake, frame }) => {
  const q = bake.track.tiltQ;
  const quat = useMemo(() => new THREE.Quaternion(q.x, q.y, q.z, q.w), [q]);
  const { ramp, pegs, spinner, finishLocalZ } = bake.track;
  const s = bake.spin[Math.min(frame, bake.spin.length - 1)];
  const end = toWorld(0, 0, ramp.length);
  return (
    <group>
      <mesh position={toWorld(0, -ramp.halfThick, ramp.length / 2)} quaternion={quat} receiveShadow>
        <boxGeometry args={[ramp.halfWidth * 2, ramp.halfThick * 2, ramp.length + 2]} />
        <meshStandardMaterial color="#dfe7f2" roughness={0.6} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={toWorld(side * (ramp.halfWidth + 0.2), 0.9, ramp.length / 2)} quaternion={quat}>
          <boxGeometry args={[0.4, 2.2, ramp.length + 2]} />
          <meshStandardMaterial color="#9fb4d6" transparent opacity={0.45} />
        </mesh>
      ))}
      {pegs.map((p, i) => (
        <mesh key={i} position={toWorld(p.x, 0.6, p.z)} quaternion={quat} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 1.2, 24]} />
          <meshStandardMaterial color="#ff006e" metalness={0.2} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={toWorld(0, spinner.halfHeight + 0.02, spinner.localZ)} quaternion={new THREE.Quaternion(s[0], s[1], s[2], s[3])} castShadow>
        <boxGeometry args={[spinner.halfLength * 2, spinner.halfHeight * 2, spinner.halfDepth * 2]} />
        <meshStandardMaterial color="#fb5607" />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={toWorld(-ramp.halfWidth + 0.25 + i * 0.5, 0.01, finishLocalZ)} quaternion={quat}>
          <boxGeometry args={[0.5, 0.02, 0.5]} />
          <meshStandardMaterial color={i % 2 ? "#111" : "#fff"} />
        </mesh>
      ))}
      <mesh position={[0, end[1] - 0.25, end[2] + 7]} receiveShadow>
        <boxGeometry args={[ramp.halfWidth * 2 + 6, 0.5, 16]} />
        <meshStandardMaterial color="#c9d6ea" />
      </mesh>
    </group>
  );
};

const Balls: React.FC<{ bake: Bake; frame: number }> = ({ bake, frame }) => {
  const row = bake.frames[Math.min(frame, bake.frames.length - 1)];
  return (
    <group>
      {bake.balls.map((b, i) => (
        <group key={i} position={[row[i * 7], row[i * 7 + 1], row[i * 7 + 2]]}
          quaternion={new THREE.Quaternion(row[i * 7 + 3], row[i * 7 + 4], row[i * 7 + 5], row[i * 7 + 6])}>
          <mesh castShadow>
            <sphereGeometry args={[bake.ballRadius, 32, 32]} />
            <meshStandardMaterial color={b.color} roughness={0.25} metalness={0.1} />
          </mesh>
          {/* white band so rolling/rotation is visible */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[bake.ballRadius * 0.995, 0.05, 8, 48]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Overlay: React.FC<{ bake: Bake; frame: number }> = ({ bake, frame }) => {
  const order = standings(bake, frame);
  const winner = bake.finish[0];
  const showWin = winner && frame >= winner.frame;
  const winOpacity = showWin ? interpolate(frame - winner.frame, [0, 8], [0, 1], { extrapolateRight: "clamp" }) : 0;
  return (
    <AbsoluteFill style={{ fontFamily: "Inter, Arial, sans-serif", color: "white" }}>
      {/* Top title — kept below the top ~8% and away from the right-side action buttons */}
      <div style={{ position: "absolute", top: 170, left: 60, right: 200, fontSize: 64, fontWeight: 900, textShadow: "0 4px 12px rgba(0,0,0,.6)" }}>
        WHO WINS? <span style={{ fontSize: 36, opacity: 0.8 }}>race seed {bake.seed}</span>
      </div>
      <div style={{ position: "absolute", top: 280, left: 60, background: "rgba(0,0,0,.45)", borderRadius: 24, padding: "18px 26px" }}>
        {order.slice(0, 8).map((i, pos) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 700, lineHeight: "54px" }}>
            <span style={{ width: 40, opacity: 0.8 }}>{pos + 1}</span>
            <span style={{ width: 30, height: 30, borderRadius: 15, background: bake.balls[i].color, display: "inline-block", border: "3px solid white" }} />
            <span>{bake.balls[i].name}</span>
          </div>
        ))}
      </div>
      {showWin && (
        <div style={{ position: "absolute", top: 1000, width: "100%", textAlign: "center", opacity: winOpacity, fontSize: 120, fontWeight: 900, color: "white", textShadow: `0 0 0 #000, 0 6px 0 ${bake.balls[winner.ball].color}, 0 10px 30px rgba(0,0,0,.6)`, }}>
          {bake.balls[winner.ball].name.toUpperCase()} WINS!
        </div>
      )}
    </AbsoluteFill>
  );
};

const Sounds: React.FC<{ bake: Bake }> = ({ bake }) => {
  // Loudest 60 contact events -> sound triggers; volume scaled by impact magnitude.
  const picked = useMemo(() => {
    const top = [...bake.contactEvents].sort((a, b) => b.mag - a.mag).slice(0, 60);
    const max = top[0]?.mag ?? 1;
    return top.map((e) => ({ ...e, vol: 0.25 + 0.75 * Math.sqrt(e.mag / max) })).sort((a, b) => a.f - b.f);
  }, [bake]);
  return (
    <>
      {picked.map((e, k) => (
        <Sequence key={k} from={e.f} durationInFrames={6} layout="none">
          <Audio src={staticFile(e.pair ? "sfx/clack.wav" : "sfx/tick.wav")} volume={e.vol} />
        </Sequence>
      ))}
      {bake.finish[0] && (
        <Sequence from={bake.finish[0].frame} durationInFrames={36} layout="none">
          <Audio src={staticFile("sfx/ding.wav")} volume={0.9} />
        </Sequence>
      )}
    </>
  );
};

export const BallRace: React.FC<{ bake: Bake | null }> = ({ bake }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (!bake) return <AbsoluteFill style={{ background: "#222" }} />;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#5fa8ff, #cfe6ff)" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 55, near: 0.1, far: 200 }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[6, 20, -4]} intensity={2.2} />
        <CameraRig bake={bake} frame={frame} />
        <Track bake={bake} frame={frame} />
        <Balls bake={bake} frame={frame} />
      </ThreeCanvas>
      <Overlay bake={bake} frame={frame} />
      <Sounds bake={bake} />
    </AbsoluteFill>
  );
};
