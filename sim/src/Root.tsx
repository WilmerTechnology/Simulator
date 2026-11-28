import React from "react";
import { Composition, staticFile } from "remotion";
import { BallRace, type Bake } from "./BallRace";

// Bake data is loaded once in calculateMetadata (JSON-serialisable, ~0.3 MB) and passed as props.
// Duration comes from the bake, so the composition always matches the simulated race.
export const RemotionRoot: React.FC = () => (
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
      // Cut 2.5 s after the podium is decided — no dead time after the finish (PoC v1 finding).
      const podium = bake.finish[Math.min(2, bake.finish.length - 1)]?.frame ?? bake.frameCount - 1;
      const durationInFrames = Math.min(bake.frameCount, podium + Math.round(bake.fps * 2.5));
      return { durationInFrames, fps: bake.fps, props: { bake } };
    }}
  />
);
