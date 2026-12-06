/**
 * Data contract for the animated corner-label lower third — used to present a
 * person or car on screen. Reuses the same fact/name split as the static
 * `CornerLabel` (see foundations/CornerLabel.tsx and HANDOFF.md §Corner
 * labels): left = fact (year/make/model or role), right = name/sub-fact,
 * box always on the outer frame edge.
 */
export type LowerThirdProps = {
  /** left part = fact (year/make/model or event category) */
  fact: string;
  /** right part = name/sub-fact */
  name: string;
  /** which side of the frame this label is anchored to — the box always sits on the outer edge */
  anchor: "left" | "right";
  /** photo tone behind the label — drives which side gets the contrasting box */
  surface: "dark" | "light";
  /** frame the label holds fully on screen before exiting, at 30fps. Default 3s. */
  holdSeconds?: number;
  /** which frame edge the whole lockup sits on. Default "bottom" (broadcast).
   * "top" is for vertical shorts/reels, where the bottom is buried under the
   * platform's caption/action UI — see `safeInsetPx`. */
  placement?: "top" | "bottom";
  /** px to inset the lockup from its placement edge, to clear the social app's
   * UI chrome (e.g. the notch/top bar on reels). Applied as the top/bottom
   * padding; the flat 64px stays on the other three sides. Default 64 —
   * matches the side inset so the broadcast "bottom" preset sits off all four
   * frame edges by the same amount. Short-form callers that need a
   * platform-specific safe area (e.g. reels caption/action UI) pass their own
   * value explicitly instead of relying on this default. */
  safeInsetPx?: number;
  /** draw the scrim gradient behind the label. Default true (broadcast).
   * The reviewed top-placed short-form recipe also uses a scrim: its true
   * knockout letters need the footage beneath the box darkened for contrast. */
  scrim?: boolean;
  /** height of the scrim gradient as a % of the frame, when `scrim` is on.
   * Default 24 — correct for a label sitting near its anchored edge (small or
   * no `safeInsetPx`), which is what the recap overlay does at inset 20.
   *
   * It is NOT derived from `safeInsetPx`, so the two are coupled by hand: a
   * large inset walks the label down into the gradient's falloff and out of
   * its own scrim. Measured on a 1080x1920 master at inset 400, the default 24
   * gives alpha 0.10 at the label's top edge and 0.00 at its bottom — no
   * coverage at all. Short-form passes 48 for that case (0.44/0.35). If you
   * change the inset, re-measure a rendered frame rather than trusting either
   * number. */
  scrimHeightPct?: number;
  /** multiplier on the base (hero) corner-label size. Default 1. Smaller
   * presets pass a fraction — the top-corner event/venue tags run 0.6 because
   * a full two-part tag ("JULY.19.26" + "KCRX") carries more text than a short
   * fact/name pair and would bleed past the frame at hero size (see the design
   * sketch's TAG_FONT_PX). */
  fontScale?: number;
};

/**
 * No reduced-motion fallback by design: this renders into a baked video file,
 * not a live page — there's no OS preference to read at playback time. If
 * this component is ever driven live (e.g. a real-time overlay), that's a
 * new use case to design for, not an oversight in this one.
 */

/**
 * One entry in a batch — the JSON contract for generating a whole video's
 * worth of lower thirds at once (see lower-third-configs/*.json for worked
 * examples). `id` is optional: when omitted, the batch UI derives a filename
 * from `fact`/`name`; set it to disambiguate two entries that would
 * otherwise slugify to the same name.
 */
export type LowerThirdBatchItem = LowerThirdProps & { id?: string };
