import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Player } from "@remotion/player";
import { AbsoluteFill, Sequence, Video, staticFile } from "remotion";
import { CaptionCard, computeCaptionDuration, CAPTION_FONT_SIZES } from "./CaptionCard";
import { CaptionCardProps } from "./types";
import { RenderQueuePanel, RenderJob } from "../dev-tools/RenderQueuePanel";
import { color, fontStack, type } from "../theme";
import shortsReference from "../../shorts-reference.json";
import videoExamples from "../../pillow/storybook-examples.json";

const meta: Meta<typeof CaptionCard> = {
  title: "Video/Caption Card",
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof CaptionCard>;

// Match caption-video.mjs: quantize each speech boundary before subtracting.
const shortsCaptionFrames =
  Math.round(shortsReference.caption.end * shortsReference.frame.fps) -
  Math.round(shortsReference.caption.start * shortsReference.frame.fps);

/** No real-footage plate here, so preview over a mid-tone gradient — the
 * translucent black box (rgba(0,0,0,0.72)) reads clearly against it, the way
 * it would over real footage (where captions land over varied backdrops). */
const FootageWindow: React.FC<{ width?: number; height?: number; children: React.ReactNode }> = ({
  width = 640,
  height = 360,
  children,
}) => (
  <div
    style={{
      width,
      height,
      background: "linear-gradient(180deg, #6b7280 0%, #3b4048 100%)",
      overflow: "hidden",
    }}
  >
    {children}
  </div>
);

const StaticFrame: React.FC<{ args: CaptionCardProps; width?: number; height?: number }> = ({ args, width, height }) => (
  <FootageWindow width={width} height={height}>
    <Player
      component={CaptionCard}
      inputProps={args}
      fps={30}
      durationInFrames={computeCaptionDuration(args.holdSeconds)}
      initialFrame={Math.floor(computeCaptionDuration(args.holdSeconds) / 2)}
      compositionWidth={1920}
      compositionHeight={1080}
      style={{ width: "100%", height: "100%" }}
      controls={false}
      clickToPlay={false}
    />
  </FootageWindow>
);

const captionStyle: React.CSSProperties = {
  fontFamily: fontStack("helvetica"),
  fontSize: type.scale.caption,
  fontWeight: 700,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: color.base.muted,
  marginBottom: 6,
};

const render = (args: CaptionCardProps) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    <div>
      <div style={captionStyle}>Static — held (mid-clip)</div>
      <StaticFrame args={args} />
    </div>
    <div>
      <div style={captionStyle}>Animated — hard cut in and out, no fade</div>
      <FootageWindow>
        <Player
          component={CaptionCard}
          inputProps={args}
          fps={30}
          durationInFrames={computeCaptionDuration(args.holdSeconds)}
          compositionWidth={1920}
          compositionHeight={1080}
          style={{ width: "100%", height: "100%" }}
          controls
          loop
        />
      </FootageWindow>
    </div>
  </div>
);

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

/**
 * Playground — type a caption line and preview it. The component uppercases
 * whatever you type; keep it short enough to sit on a single line (the card
 * hugs the text and does not wrap).
 */
export const Playground: StoryObj<CaptionCardProps> = {
  args: { text: "Yeah and then I ran right into that cow.", holdSeconds: 2.5 },
  argTypes: {
    text: { control: "text", description: "Caption line — one line, uppercased on render" },
    fontSizePx: {
      control: "inline-radio",
      options: [...CAPTION_FONT_SIZES],
      description:
        "Type size (h2/h1/heroSm on the brand scale). A whole caption set uses ONE size — pick it with fitCaptionFontSize against every line, never per card.",
    },
    holdSeconds: { control: { type: "number", min: 0.5, step: 0.5 }, description: "Seconds the card is on screen" },
  },
  render: (args) => {
    const slug = slugify(args.text) || "caption";
    const job: RenderJob = { id: "single", label: args.text, filename: slug, props: args };
    return (
      <div style={{ display: "flex", gap: 40, alignItems: "flex-start" }}>
        <RenderQueuePanel title="Export caption" jobs={[job]} compositionId="CaptionCard" entry="src/index.ts" />
        {render(args)}
      </div>
    );
  },
};

/** The locked design from the backlog sketch. */
export const Main: Story = {
  args: { text: "Yeah and then I ran right into that cow.", holdSeconds: 2.5 },
  render,
};

/** One timed card from the shared Shorts fixture, rendered in the actual
 * vertical frame. Browser preview stays interactive and Python-free. */
export const ShortsCaption: Story = {
  args: {
    text: shortsReference.caption.text,
    fontSizePx: shortsReference.caption.fontSizePx,
    bottomOffsetPx: shortsReference.caption.bottomOffsetPx,
    holdSeconds: shortsCaptionFrames / shortsReference.frame.fps,
  },
  parameters: {
    docs: { description: { story: "This is one card from shorts-reference.json. Full export parity requires the corrected 62-card timing set, width checks, caption boundaries, and audio comparison described in MOTION_GRAPHICS.md." } },
  },
  render: (args) => (
    <div style={{ width: 270, height: 480, background: "linear-gradient(180deg, #777 0%, #242424 100%)", overflow: "hidden" }}>
      <Player
        component={CaptionCard}
        inputProps={args}
        fps={shortsReference.frame.fps}
        durationInFrames={computeCaptionDuration(args.holdSeconds, shortsReference.frame.fps)}
        compositionWidth={shortsReference.frame.width}
        compositionHeight={shortsReference.frame.height}
        style={{ width: "100%", height: "100%" }}
        controls
        loop
      />
    </div>
  ),
};

/** Four live caption cards over the same clean footage used for the Pillow
 * export comparison. The browser draws the cards through CaptionCard. */
const CaptionSequence: React.FC<{ orientation: "vertical" | "horizontal" }> = ({ orientation }) => {
  const fixture = videoExamples.captionSequence;
  const firstFrame = Math.round(fixture.sourceStartSeconds * 30);
  return <AbsoluteFill>
    <Video src={staticFile(`pillow/caption-sequence-${orientation}.clean.mp4`)} />
    {fixture.cards.map((card, index) => {
      const from = Math.round(card.start * 30) - firstFrame;
      const durationInFrames = Math.round(card.end * 30) - Math.round(card.start * 30);
      return <Sequence key={index} from={from} durationInFrames={durationInFrames}>
        <CaptionCard text={card.text} holdSeconds={durationInFrames / 30}
          fontSizePx={orientation === "vertical" ? fixture.fontSizePx : 72}
          bottomOffsetPx={orientation === "vertical" ? 500 : 80} />
      </Sequence>;
    })}
  </AbsoluteFill>;
};

const footageSequence = (orientation: "vertical" | "horizontal") => {
  const portrait = orientation === "vertical";
  return <div>
    <p style={captionStyle}>Four timed captions over real OIO footage · live Video preview</p>
    {!portrait && <p style={{ color: color.base.muted }}>Horizontal caption sizing is under review in Apex issue #69.</p>}
    <Player component={CaptionSequence} inputProps={{ orientation }} fps={30}
      durationInFrames={91} compositionWidth={portrait ? 1080 : 1920}
      compositionHeight={portrait ? 1920 : 1080} controls loop
      style={{ width: portrait ? 270 : 640, maxWidth: "100%" }} />
  </div>;
};

export const VerticalFootage: Story = {
  name: "Vertical footage · four captions",
  render: () => footageSequence("vertical"),
};

export const HorizontalFootage: Story = {
  name: "Horizontal footage · four captions",
  render: () => footageSequence("horizontal"),
};
