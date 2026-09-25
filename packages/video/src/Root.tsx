import "./index.css";
import { Composition, Still } from "remotion";
import { LeaderboardComposition, LeaderboardProps, resolveConfig } from "./leaderboard/Leaderboard";
import type { LeaderboardConfig } from "./leaderboard/types";
import { LeaderboardRunSequenceComposition } from "./leaderboard/LeaderboardRunSequence";
import { computeDuration } from "./leaderboard/layout";
import { computeRunSequenceDuration } from "./leaderboard/runSequence";
import { LowerThird, computeLowerThirdDuration } from "./lower-third/LowerThird";
import { LowerThirdProps } from "./lower-third/types";
import { EventDate } from "./event-tags/EventDate";
import { VenueTag } from "./event-tags/VenueTag";
import { EventDateProps, VenueTagProps } from "./event-tags/types";
import { SocialLink, computeSocialLinkDuration } from "./social-link/SocialLink";
import { SocialLinkProps } from "./social-link/types";
import { CaptionCard, computeCaptionDuration } from "./caption-card/CaptionCard";
import { CaptionCardProps } from "./caption-card/types";
import { RunHud, computeRunHudDuration } from "./run-hud/RunHud";
import { PartsListComposition, PartsListProps, resolveConfig as resolvePartsConfig } from "./parts-list/PartsList";
import { computeDuration as computePartsDuration } from "./parts-list/layout";
import { RunHudProps } from "./run-hud/types";
import { TravelMap, computeTravelMapDuration } from "./travel-map/TravelMap";
import { TravelMapProps } from "./travel-map/types";
import { SplitTimeComparison, SplitTimeComparisonProps } from "./split-time/SplitTimeComparison";
import { SocialCard, SocialCardProps } from "./social/SocialCard";
import { aspectById } from "./social/aspects";
import { frame } from "./theme";
// Title-less on purpose — see LeaderboardConfig.title docs: a config that omits
// `title` inherits whatever defaultProps last had via Remotion's shallow prop
// merge, so the safest default is one with no optional fields set at all.
// TEMP: swapped to autocross-position-change.json for debugging the position-
// change animation directly in Studio — revert to track.json when done.
import defaultLeaderboardConfig from "../leaderboard-configs/autocross-position-change.json";
import defaultVerticalLeaderboardConfig from "../leaderboard-configs/vertical-rallycross.json";
import defaultVerticalLowerLeaderboardConfig from "../leaderboard-configs/vertical-rallycross-lower.json";
import defaultRunSequenceConfig from "../leaderboard-configs/rallycross-run-sequence.json";
import nessieExhaust from "../parts-list-configs/datasets/nessie-exhaust.json";
import partsLandscape from "../parts-list-configs/presets/landscape.json";
import partsPortrait from "../parts-list-configs/presets/portrait.json";

/** A board's fps comes from its config (default 30 — what every existing
 * board renders at). Returned from `calculateMetadata` alongside the duration
 * so the two can't disagree: the duration is computed IN frames, so deriving
 * it from a different fps than the composition actually runs at would make the
 * render end early or hang on black. */
const LEADERBOARD_DEFAULT_FPS = 30;
const leaderboardMetadata = (config: LeaderboardConfig) => {
  const fps = config.fps ?? LEADERBOARD_DEFAULT_FPS;
  return { fps, durationInFrames: computeDuration(config, fps) };
};
const runSequenceMetadata = (config: LeaderboardConfig) => {
  const fps = config.fps ?? LEADERBOARD_DEFAULT_FPS;
  return { fps, durationInFrames: computeRunSequenceDuration(config, fps) };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/*
        One composition for every leaderboard, driven entirely by a JSON config
        (see ../leaderboard-configs/*.json and video-components/README.md for the
        data contract). To render a new leaderboard, no code changes needed:
          npx remotion render src/index.ts Leaderboard out/name.mp4 --props=./leaderboard-configs/name.json
      */}
      <Composition
        id="Leaderboard"
        component={LeaderboardComposition}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={90}
        defaultProps={defaultLeaderboardConfig as LeaderboardProps}
        calculateMetadata={({ props }) => ({
          ...leaderboardMetadata(resolveConfig(props as LeaderboardProps)),
        })}
      />
      {/*
        Same component, portrait frame — full-bleed vertical (issue #13:
        vertical shorts). `frameWidth`/`frameHeight` in the config drive the
        board's own sizing (see layout.ts); the Composition's width/height
        just need to match so the frame Remotion renders isn't cropping a
        board sized for a different canvas.
      */}
      <Composition
        id="LeaderboardVertical"
        component={LeaderboardComposition}
        width={frame.verticalVideo.width}
        height={frame.verticalVideo.height}
        fps={30}
        durationInFrames={90}
        defaultProps={defaultVerticalLeaderboardConfig as LeaderboardProps}
        calculateMetadata={({ props }) => ({
          ...leaderboardMetadata(resolveConfig(props as LeaderboardProps)),
        })}
      />
      {/*
        The board's own crop, sized to sit directly under a landscape 16:9
        clip stacked above it in a portrait edit (issue #13) — 1080x1312
        (~68% of a 1920-tall canvas; a 1080-wide 16:9 clip takes the
        remaining ~608px). `fillFrame` in the config top-anchors the board
        flush against this crop's top edge (= flush against the video's
        bottom edge once stacked) without changing row size — see
        layout.ts's computeLayout and LeaderboardConfig.fillFrame.
      */}
      <Composition
        id="LeaderboardVerticalLower"
        component={LeaderboardComposition}
        width={frame.verticalVideoLower.width}
        height={frame.verticalVideoLower.height}
        fps={30}
        durationInFrames={90}
        defaultProps={defaultVerticalLowerLeaderboardConfig as LeaderboardProps}
        calculateMetadata={({ props }) => ({
          ...leaderboardMetadata(resolveConfig(props as LeaderboardProps)),
        })}
      />
      {/*
        Chains the Leaderboard's existing run-to-run camera-follow transition
        across every run of the event, back to back (issue #13) — a config
        with a full `racers[].runs` history in, one continuous "race through
        the event" render out. Same 1080x1312 "lower" crop as
        LeaderboardVerticalLower, since this is meant to pair with a
        landscape clip stacked above it. See leaderboard/runSequence.ts.
      */}
      <Composition
        id="LeaderboardRunSequence"
        component={LeaderboardRunSequenceComposition}
        width={frame.verticalVideoLower.width}
        height={frame.verticalVideoLower.height}
        fps={30}
        durationInFrames={90}
        defaultProps={defaultRunSequenceConfig as LeaderboardProps}
        calculateMetadata={({ props }) => ({
          ...runSequenceMetadata(resolveConfig(props as LeaderboardProps)),
        })}
      />
      <Composition
        id="LowerThird"
        component={LowerThird}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeLowerThirdDuration()}
        defaultProps={
          {
            // locked as the one house style: white box, entering from the
            // right — see the "Main" story in LowerThird.stories.tsx.
            fact: "85 MR2",
            name: "GOBLIN",
            anchor: "right",
            surface: "dark",
            holdSeconds: 3,
          } satisfies LowerThirdProps
        }
        calculateMetadata={({ props }) => ({
          durationInFrames: computeLowerThirdDuration((props as LowerThirdProps).holdSeconds),
        })}
      />
      {/*
        Event date/time corner label (issue #2) — a thin preset over the same
        LowerThird engine, anchored top-right at the smaller tag size. Box =
        region/discipline code, plain word = the event date. Driven by its own
        `code`/`dateISO` contract; the shared choreography's duration math is
        reused directly (font size doesn't affect timing).
          npx remotion render src/index.ts EventDate out/event-date.mp4 --props=./event-tag-configs/name.json
      */}
      <Composition
        id="EventDate"
        component={EventDate}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeLowerThirdDuration()}
        defaultProps={
          {
            code: "KCRX",
            dateISO: "2026-07-19",
            holdSeconds: 3,
          } satisfies EventDateProps
        }
        calculateMetadata={({ props }) => ({
          durationInFrames: computeLowerThirdDuration((props as EventDateProps).holdSeconds),
        })}
      />
      {/*
        Venue/track tag (issue #5) — the left-anchored top-corner sibling of
        EventDate, same LowerThird engine at the tag size. Box = venue name,
        plain word = city/state. Own `venue`/`location` contract; the shared
        choreography's duration math is reused directly.
          npx remotion render src/index.ts VenueTag out/venue.mp4 --props=./event-tag-configs/name.json
      */}
      <Composition
        id="VenueTag"
        component={VenueTag}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeLowerThirdDuration()}
        defaultProps={
          {
            venue: "I-35 SPEEDWAY",
            location: "WINSTON, MISSOURI",
            holdSeconds: 3,
          } satisfies VenueTagProps
        }
        calculateMetadata={({ props }) => ({
          durationInFrames: computeLowerThirdDuration((props as VenueTagProps).holdSeconds),
        })}
      />
      {/*
        Social-link corner label (issue #1) — an icon-knockout box + handle
        over the same shared corner-label choreography, entering from the left.
        `platform` picks the brand glyph (and whether the slash shows); `handle`
        is the plain word. Same duration math as the other corner labels.
          npx remotion render src/index.ts SocialLink out/social.mp4 --props=./social-link-configs/name.json
      */}
      <Composition
        id="SocialLink"
        component={SocialLink}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeSocialLinkDuration()}
        defaultProps={
          {
            platform: "instagram",
            handle: "OIORACING",
            surface: "dark",
            holdSeconds: 3,
          } satisfies SocialLinkProps
        }
        calculateMetadata={({ props }) => ({
          durationInFrames: computeSocialLinkDuration((props as SocialLinkProps).holdSeconds),
        })}
      />
      {/*
        Burned-in caption card (issue #4) — forced captions for hard-to-hear
        dialogue. One line, hugging the text, translucent black box,
        bottom-center; hard cut in and out. Duration derives from holdSeconds.
          npx remotion render src/index.ts CaptionCard out/caption.mp4 --props=./caption-configs/name.json
      */}
      <Composition
        id="CaptionCard"
        component={CaptionCard}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeCaptionDuration()}
        defaultProps={
          {
            text: "Yeah and then I ran right into that cow.",
            holdSeconds: 2.5,
          } satisfies CaptionCardProps
        }
        calculateMetadata={({ props }) => {
          const p = props as CaptionCardProps;
          return {
            durationInFrames: computeCaptionDuration(p.holdSeconds),
            // one composition serves both masters — a 1920x1080 broadcast cut
            // and a 1080x1920 short-form one. The card reads its own frame to
            // decide which safe-area inset applies, so the size has to be real
            // composition metadata, not just a style.
            width: p.frameWidth ?? 1920,
            height: p.frameHeight ?? 1080,
          };
        }}
      />
      {/*
        Run HUD (issue #6) — a persistent on-screen HUD for the run in
        progress, rendered as a real LeaderboardRow with a live THIS RUN
        count-up plus cone-hit icons at the row's right edge. Transparent
        background: composite over run footage. Duration = run length + hold.
          npx remotion render src/index.ts RunHud out/run-hud.mov --props=./run-hud-configs/name.json
      */}
      <Composition
        id="RunHud"
        component={RunHud}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeRunHudDuration(14.702, 1)}
        defaultProps={
          {
            racer: { pos: 1, name: "Hudson Smith", car: "2009 Honda Fit Sport", runs: [56.008, 53.745, 53.342, 52.281] },
            thisRun: 14.702,
            cones: 2,
            event: "autocross",
            holdSeconds: 1,
          } satisfies RunHudProps
        }
        calculateMetadata={({ props }) => {
          const p = props as RunHudProps;
          return { durationInFrames: computeRunHudDuration(p.thisRun, p.holdSeconds) };
        }}
      />
      {/*
        Travel-map mileage animation (issue #7) — an Indiana Jones-style route
        that draws origin→destination while the mileage counts off. Transparent
        background: composite over driving footage (or an illustrated map base).
          npx remotion render src/index.ts TravelMap out/travel-map.mov --props=./travel-map-configs/name.json
      */}
      {/*
        Parts/price list (issue #35) — a receipt that appears SEVERAL TIMES
        across one video. Each appearance is its own clip: it opens at the top
        of the list, travels down to where that visit's parts go, lands them,
        and updates the total. Pick which one with `appearance` (0-based, or
        "recap" for the closing tally):
          npx remotion render src/index.ts PartsList out/a1.mov --props=./parts-list-configs/datasets/nessie-exhaust.json
        `--props` shallow-merges, so add `"appearance": 2` to that JSON or pass
        a merged file — the Playground's export panel writes one job per
        appearance for exactly this reason.
      */}
      <Composition
        id="PartsList"
        component={PartsListComposition}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={90}
        defaultProps={{ ...partsLandscape, ...nessieExhaust, appearance: 0 } as PartsListProps}
        calculateMetadata={({ props }) => {
          // Width and height come from the config too, not just the duration: a
          // receipt cut to a specific clip has to render at THAT clip's frame
          // so it overlays 1:1 instead of being scaled into place afterwards.
          const c = resolvePartsConfig(props as PartsListProps);
          return {
            durationInFrames: computePartsDuration(c, 30),
            ...(c.frameWidth ? { width: c.frameWidth } : {}),
            ...(c.frameHeight ? { height: c.frameHeight } : {}),
          };
        }}
      />
      {/*
        Same component, portrait. The sheet sits in the upper band (y=200,
        ending above the ~500px bottom UI stack) with the lower half of the
        frame left free, and its window is capped at five rows regardless of
        what the frame could fit — see `MAX_ROWS` in parts-list/layout.ts.
      */}
      <Composition
        id="PartsListVertical"
        component={PartsListComposition}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={90}
        defaultProps={{ ...partsPortrait, ...nessieExhaust, appearance: 0 } as PartsListProps}
        calculateMetadata={({ props }) => {
          // Width and height come from the config too, not just the duration: a
          // receipt cut to a specific clip has to render at THAT clip's frame
          // so it overlays 1:1 instead of being scaled into place afterwards.
          const c = resolvePartsConfig(props as PartsListProps);
          return {
            durationInFrames: computePartsDuration(c, 30),
            ...(c.frameWidth ? { width: c.frameWidth } : {}),
            ...(c.frameHeight ? { height: c.frameHeight } : {}),
          };
        }}
      />
      <Composition
        id="TravelMap"
        component={TravelMap}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeTravelMapDuration()}
        defaultProps={
          {
            fromLabel: "KC",
            toLabel: "LAKE GARNETT",
            miles: 77,
            drawSeconds: 3.5,
            holdSeconds: 1.5,
          } satisfies TravelMapProps
        }
        calculateMetadata={({ props }) => {
          const p = props as TravelMapProps;
          return { durationInFrames: computeTravelMapDuration(p.holdSeconds, p.drawSeconds) };
        }}
      />
      {/*
        Head-to-head split-time comparison — side-by-side run breakdown for
        two drivers. Transparent background; composite over footage or a
        results graphic. Export as PNG and layer in DaVinci Resolve.
          npx remotion render src/index.ts SplitTime out.png --props=./split-time-configs/name.json
      */}
      <Still
        id="SplitTime"
        component={SplitTimeComparison as React.FC}
        width={1080}
        height={300}
        defaultProps={
          {
            driver1: {
              name: "Hudson Smith",
              car: "2009 Honda Fit Sport",
              runs: [57.414, 55.212, 54.801, 53.342],
              cones: [0, 0, 0, 0],
              total: 220.769,
            },
            driver2: {
              name: "Randall Salso",
              car: "Toyota",
              runs: [55.900, 53.287, 52.100, 51.287],
              cones: [0, 0, 0, 0],
              total: 212.574,
            },
          } as SplitTimeComparisonProps
        }
      />
      {/*
        Headless PNG export of a single branded social card — no Storybook,
        no browser interaction. See scripts/render-social-still.mjs.
          npx remotion render src/index.ts SocialCard out.png --props=./props.json
      */}
      <Still
        id="SocialCard"
        component={SocialCard}
        width={1080}
        height={1350}
        defaultProps={
          {
            imagePath: "",
            fact: "",
            name: "",
            anchor: "right",
            surface: "dark",
            cropX: 50,
            cropY: 50,
            zoom: 1,
            aspectId: "portrait",
          } as SocialCardProps
        }
        calculateMetadata={({ props }) => {
          const aspect = aspectById((props as SocialCardProps).aspectId);
          return { width: aspect.width, height: aspect.height };
        }}
      />
    </>
  );
};
