import React, { useEffect, useState } from "react";
import { color, fontStack } from "../theme";

type Preview = { video: string; poster: string; engine: "Pillow" };

/** Storybook's media is encoded from PNGs drawn by pillow/render.py. */
export const PillowClip: React.FC<{
  component: string;
  props: Record<string, unknown>;
  width: number;
  height: number;
  displayWidth?: number;
}> = ({ component, props, width, height, displayWidth = height > width ? 270 : 640 }) => {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState("");
  const key = JSON.stringify({ component, props, width, height });

  useEffect(() => {
    const controller = new AbortController();
    setPreview(null);
    setError("");
    fetch("/pillow-render", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: key,
      signal: controller.signal,
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Pillow render failed");
      return data as Preview;
    }).then(setPreview).catch((reason: unknown) => {
      if (!controller.signal.aborted) setError(String(reason));
    });
    return () => controller.abort();
  }, [key]);

  return (
    <div style={{ fontFamily: fontStack("helvetica"), color: color.base.white }}>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", marginBottom: 8 }}>
        PILLOW · GENERATED FRAMES · {width}×{height} / 30 FPS
      </div>
      {error && <div role="alert">{error}</div>}
      {!error && !preview && <div role="status">Rendering frames with Pillow…</div>}
      {/* Browser playback of the Pillow-generated MP4, never a Remotion composition. */}
      {/* eslint-disable-next-line @remotion/warn-native-media-tag */}
      {preview && <video key={preview.video} src={preview.video} poster={preview.poster} controls loop
        width={displayWidth} height={Math.round(displayWidth * height / width)}
        style={{ display: "block", background: "#242424" }} />}
    </div>
  );
};
