import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Player } from "@remotion/player";
import { AbsoluteFill, Video, staticFile } from "remotion";
import { CaptionCard, computeCaptionDuration } from "../caption-card/CaptionCard";
import { LowerThird } from "../lower-third/LowerThird";
import { EventDate } from "../event-tags/EventDate";
import { VenueTag } from "../event-tags/VenueTag";
import { ChapterMarker } from "../chapter-marker/ChapterMarker";
import { TravelMap, computeTravelMapDuration } from "../travel-map/TravelMap";
import { computeCornerLabelDuration } from "../corner-label/staging";
import { PillowClip } from "./PillowClip";
import examples from "../../pillow/storybook-examples.json";
import { color, fontStack } from "../theme";

type Kind = "caption-card" | "lower-third" | "event-date" | "venue-tag" | "chapter-marker" | "travel-map";
type Field = { key: string; label: string; type?: "number" | "checkbox" | "select"; options?: string[] };
const fields: Record<Kind, Field[]> = {
  "caption-card": [{ key: "text", label: "Caption text" }, { key: "fontSizePx", label: "Font size", type: "number" }, { key: "holdSeconds", label: "Hold seconds", type: "number" }],
  "lower-third": [{ key: "fact", label: "Box text" }, { key: "name", label: "Plain text" }, { key: "anchor", label: "Anchor", type: "select", options: ["left", "right"] }, { key: "surface", label: "Surface", type: "select", options: ["dark", "light"] }, { key: "placement", label: "Placement", type: "select", options: ["top", "bottom"] }, { key: "scrim", label: "Scrim", type: "checkbox" }, { key: "safeInsetPx", label: "Safe inset", type: "number" }, { key: "fontScale", label: "Font scale", type: "number" }, { key: "holdSeconds", label: "Hold seconds", type: "number" }],
  "event-date": [{ key: "code", label: "Event code" }, { key: "dateISO", label: "Date (YYYY-MM-DD)" }, { key: "holdSeconds", label: "Hold seconds", type: "number" }],
  "venue-tag": [{ key: "venue", label: "Venue" }, { key: "location", label: "Location" }, { key: "holdSeconds", label: "Hold seconds", type: "number" }],
  "chapter-marker": [{ key: "seq", label: "Sequence", type: "number" }, { key: "title", label: "Title" }, { key: "holdSeconds", label: "Hold seconds", type: "number" }],
  "travel-map": [{ key: "fromLabel", label: "From" }, { key: "toLabel", label: "To" }, { key: "miles", label: "Miles", type: "number" }, { key: "drawSeconds", label: "Draw seconds", type: "number" }, { key: "holdSeconds", label: "Hold seconds", type: "number" }, { key: "showMileage", label: "Show mileage", type: "checkbox" }],
};
const defaults: Record<Kind, Record<string, unknown>> = {
  "caption-card": { text: "AE92 Corolla", fontSizePx: 58, bottomOffsetPx: 500, holdSeconds: 1.067 },
  "lower-third": examples.clips[0].props,
  "event-date": examples.clips[2].props,
  "venue-tag": examples.clips[3].props,
  "chapter-marker": examples.clips[4].props,
  "travel-map": examples.clips[5].props,
};

const PreviewComposition: React.FC<{ kind: Kind; props: Record<string, unknown>; orientation: "vertical" | "horizontal" }> = ({ kind, props, orientation }) => {
  const graphic = kind === "caption-card" ? <CaptionCard {...(props as unknown as React.ComponentProps<typeof CaptionCard>)} />
    : kind === "lower-third" ? <LowerThird {...(props as unknown as React.ComponentProps<typeof LowerThird>)} />
    : kind === "event-date" ? <EventDate {...(props as unknown as React.ComponentProps<typeof EventDate>)} />
    : kind === "venue-tag" ? <VenueTag {...(props as unknown as React.ComponentProps<typeof VenueTag>)} />
    : kind === "chapter-marker" ? <ChapterMarker {...(props as unknown as React.ComponentProps<typeof ChapterMarker>)} />
    : <TravelMap {...(props as unknown as React.ComponentProps<typeof TravelMap>)} />;
  return <AbsoluteFill style={{ background: kind === "travel-map" ? "linear-gradient(155deg,#3a4a3f,#1a2320)" : "linear-gradient(#6b7280,#3b4048)" }}>
    {kind === "caption-card" && <Video src={staticFile(`pillow/caption-${orientation}.clean.mp4`)} loop />}
    {graphic}
  </AbsoluteFill>;
};

const Studio = () => {
  const [kind, setKind] = useState<Kind>("caption-card");
  const [props, setProps] = useState<Record<string, unknown>>(defaults["caption-card"]);
  const [orientation, setOrientation] = useState<"vertical" | "horizontal">("vertical");
  const portrait = kind === "caption-card" ? orientation === "vertical" : kind === "lower-third" && props.placement === "top";
  const width = portrait ? 1080 : 1920;
  const height = portrait ? 1920 : 1080;
  const hold = Number(props.holdSeconds ?? 3);
  const duration = kind === "caption-card" ? computeCaptionDuration(hold)
    : kind === "travel-map" ? computeTravelMapDuration(hold, Number(props.drawSeconds ?? 3.5))
    : computeCornerLabelDuration(hold);
  const choose = (next: Kind) => { setKind(next); setProps(defaults[next]); };
  const chooseOrientation = (next: "vertical" | "horizontal") => {
    setOrientation(next);
    setProps(current => ({ ...current, fontSizePx: next === "vertical" ? 58 : 72,
      bottomOffsetPx: next === "vertical" ? 500 : 80 }));
  };
  const inputStyle: React.CSSProperties = { background: "#242424", border: "1px solid #777", color: "white", padding: 8, width: "100%", boxSizing: "border-box" };
  return <div style={{ color: "white", fontFamily: fontStack("helvetica"), maxWidth: 1350 }}>
    <h1>Video component studio</h1>
    <p>Set one set of props. The Video preview responds immediately; local Storybook renders the same props with Pillow and FFmpeg for download. Compare appearance and motion before production use. Ready-made exports are under Video / Rendered Examples in a hosted build.</p>
    <div style={{ display: "grid", gridTemplateColumns: "minmax(230px, 320px) minmax(300px, 1fr) minmax(300px, 1fr)", gap: 24, alignItems: "start" }}>
      <div>
        <label>Component<select style={inputStyle} value={kind} onChange={e => choose(e.target.value as Kind)}>{Object.keys(fields).map(value => <option key={value} value={value}>{value}</option>)}</select></label>
        {kind === "caption-card" && <label style={{ display: "block", marginTop: 12 }}>Format<select style={inputStyle} value={orientation} onChange={e => chooseOrientation(e.target.value as "vertical" | "horizontal")}><option value="vertical">Vertical</option><option value="horizontal">Horizontal</option></select></label>}
        {fields[kind].map(field => <label key={field.key} style={{ display: "block", marginTop: 12 }}>{field.label}
          {field.type === "checkbox" ? <input type="checkbox" checked={Boolean(props[field.key])} onChange={e => setProps({ ...props, [field.key]: e.target.checked })} />
            : field.type === "select" ? <select style={inputStyle} value={String(props[field.key] ?? "")} onChange={e => setProps({ ...props, [field.key]: e.target.value })}>{field.options?.map(option => <option key={option}>{option}</option>)}</select>
              : <input style={inputStyle} type={field.type ?? "text"} step={field.type === "number" ? "any" : undefined} value={String(props[field.key] ?? "")} onChange={e => setProps({ ...props, [field.key]: field.type === "number" ? Number(e.target.value) : e.target.value })} />}
        </label>)}
      </div>
      <div><h2>Video · interactive preview</h2><Player key={`${kind}-${width}`} component={PreviewComposition} inputProps={{ kind, props, orientation }} fps={30} durationInFrames={Math.max(1, duration)} compositionWidth={width} compositionHeight={height} controls loop style={{ width: "100%", aspectRatio: `${width}/${height}`, maxHeight: 700, background: "#242424" }} /></div>
      <div><h2>Pillow + FFmpeg · local export</h2><PillowClip component={kind} props={props} width={width} height={height} plate={kind === "caption-card" ? orientation : undefined} debounceMs={450} displayWidth={portrait ? 300 : 480} /><p style={{ color: color.base.muted }}>Renders automatically after an edit. Local Storybook only.</p></div>
    </div>
  </div>;
};

const meta: Meta<typeof Studio> = { title: "Video/Local Studio", component: Studio, parameters: { layout: "fullscreen" } };
export default meta;
export const PreviewAndExport: StoryObj<typeof Studio> = {};
