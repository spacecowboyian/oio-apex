import React from "react";
import { color, fontStack } from "../theme";

/** Committed Pillow output: available immediately in a static Storybook build. */
export const PillowExample: React.FC<{
  id: string;
  label: string;
  width: number;
  height: number;
  displayWidth?: number;
}> = ({ id, label, width, height, displayWidth = height > width ? 270 : 640 }) => (
  <div style={{ color: color.base.white, fontFamily: fontStack("helvetica") }}>
    <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", marginBottom: 8 }}>
      PILLOW · PRE-RENDERED EXAMPLE · {width}×{height} / 30 FPS
    </div>
    <div style={{ fontSize: 14, color: color.base.muted, marginBottom: 10 }}>{label}</div>
    {/* eslint-disable-next-line @remotion/warn-native-media-tag */}
    <video src={`/pillow/${id}.mp4`} poster={`/pillow/${id}.poster.png`} controls loop
      preload="metadata" width={displayWidth} height={Math.round(displayWidth * height / width)}
      style={{ display: "block", background: "#242424", maxWidth: "100%", height: "auto" }} />
  </div>
);
