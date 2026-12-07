/// <reference types="vite/client" />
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
  plate?: "vertical" | "horizontal";
  debounceMs?: number;
}> = ({ component, props, width, height, plate, debounceMs = 0,
  displayWidth = height > width ? 270 : 640 }) => {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState("");
  const key = JSON.stringify({ component, props, width, height, plate });

  useEffect(() => {
    if (import.meta.env.PROD) return;
    const controller = new AbortController();
    setPreview(null);
    setError("");
    const timer = window.setTimeout(() => fetch("/pillow-render", {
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
    }), debounceMs);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [key, debounceMs]);

  if (import.meta.env.PROD) return <p>Run Storybook locally to change these props and render with Pillow.</p>;

  return (
    <div style={{ fontFamily: fontStack("helvetica"), color: color.base.white }}>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", marginBottom: 8 }}>
        PILLOW · LOCAL RENDER · {width}×{height} / 30 FPS
      </div>
      {error && <div role="alert">{error}</div>}
      {!error && !preview && <div role="status">Rendering frames with Pillow…</div>}
      {/* Browser playback of the Pillow-generated MP4, never a Remotion composition. */}
      {/* eslint-disable-next-line @remotion/warn-native-media-tag */}
      {preview && <video key={preview.video} src={preview.video} poster={preview.poster} controls loop
        width={displayWidth} height={Math.round(displayWidth * height / width)}
        style={{ display: "block", background: "#242424" }} />}
      {preview && <a href={preview.video} download={`apex-${component}.mp4`}
        style={{ display: "inline-block", color: color.core.spark.ramp[500], marginTop: 10 }}>
        Download Pillow export
      </a>}
    </div>
  );
};
