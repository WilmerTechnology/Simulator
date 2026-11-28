import { Config } from "@remotion/cli/config";

// See knowledge/production-guidelines/remotion-pipeline.md and render-infrastructure.md
Config.setVideoImageFormat("jpeg");
Config.setCodec("h264");
Config.setCrf(18);
// WebGL backend: "angle" uses a GPU when available; "swangle" = software (CPU-only machines).
Config.setChromiumOpenGlRenderer("swangle");
