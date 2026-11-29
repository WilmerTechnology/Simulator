import React from "react";
import { Composition, staticFile } from "remotion";
import { BallRace, type Bake } from "./BallRace";
import { RaceV2, type BakeV2 } from "./v2/RaceV2";
import { RaceV3, type BakeV3 } from "./v3/RaceV3";

// Output frame -> simulation frame. Slow-motion = repeating sim frames (pure, deterministic).
const buildTimeMap = (b: BakeV2) => {
  const win = b.finish[0]?.frame ?? b.frameCount - 1;
  const podium = b.finish[Math.min(2, b.finish.length - 1)]?.frame ?? b.frameCount - 1;
  const end = Math.min(b.frameCount - 1, Math.max(podium, win + 22) + 75);
  const slowFrom = win - 12, slowTo = win + 6, factor = 3;
  const map: number[] = [];
  for (let f = 0; f <= end; f++) {
    const reps = f >= slowFrom && f < slowTo ? factor : 1;
    for (let r = 0; r < reps; r++) map.push(f);
  }
  return map;
};

export const RemotionRoot: React.FC = () => (
  <>
    {/* v1 proof-of-concept (R3) */}
    <Composition
      id="BallRace"
      component={BallRace}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={300}
      defaultProps={{ bake: null as Bake | null }}
      calculateMetadata={async () => {
        const res = await fetch(staticFile("race.json"));
        const bake = (await res.json()) as Bake;
        const podium = bake.finish[Math.min(2, bake.finish.length - 1)]?.frame ?? bake.frameCount - 1;
        const durationInFrames = Math.min(bake.frameCount, podium + Math.round(bake.fps * 2.5));
        return { durationInFrames, fps: bake.fps, props: { bake } };
      }}
    />
    {/* v2: start gate + countdown, 8 ball types, multi-camera, slow-motion finish — 9:16 */}
    <Composition
      id="RaceV2"
      component={RaceV2}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={600}
      defaultProps={{ bake: null as BakeV2 | null, timeMap: [] as number[] }}
      calculateMetadata={async () => {
        const res = await fetch(staticFile("race-v2.json"));
        const bake = (await res.json()) as BakeV2;
        const timeMap = buildTimeMap(bake);
        return { durationInFrames: timeMap.length, fps: bake.fps, props: { bake, timeMap } };
      }}
    />
    {/* v3: country race — no text, one continuous pack camera, long course — 9:16 */}
    <Composition
      id="RaceV3"
      component={RaceV3}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={900}
      defaultProps={{ bake: null as BakeV3 | null }}
      calculateMetadata={async () => {
        const res = await fetch(staticFile("race-v3.json"));
        const bake = (await res.json()) as BakeV3;
        const last = bake.finish[bake.finish.length - 1]?.frame ?? bake.frameCount - 1;
        return { durationInFrames: Math.min(bake.frameCount, last + 60), fps: bake.fps, props: { bake } };
      }}
    />
    {/* Episodes: country races from the episode factory (scripts/episodes.mjs). Render with
        --props='{"episode":"E01"}' */}
    <Composition
      id="Episode"
      component={RaceV3}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={900}
      defaultProps={{ episode: "E01", bake: null as BakeV3 | null }}
      calculateMetadata={async ({ props }) => {
        const res = await fetch(staticFile(`episodes/${props.episode}.json`));
        const bake = (await res.json()) as BakeV3;
        const last = bake.finish[bake.finish.length - 1]?.frame ?? bake.frameCount - 1;
        return { durationInFrames: Math.min(bake.frameCount, last + 60), fps: bake.fps, props: { ...props, bake } };
      }}
    />
  </>
);
