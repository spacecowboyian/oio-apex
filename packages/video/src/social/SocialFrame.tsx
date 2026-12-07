import React from "react";
import "../foundations/fonts";
import { BrandCircle } from "../foundations/BrandCircle";
import { CornerLabel } from "../foundations/CornerLabel";
import { color, social } from "../theme";
import type { Aspect } from "./aspects";

export type SocialFrameFields = {
  fact: string;
  name: string;
  anchor: "left" | "right";
  surface: "dark" | "light";
  /** focal point the crop pans around, 0-100% of the image */
  cropX: number;
  cropY: number;
  /** 1 = fills the frame with no extra crop; >1 zooms in around (cropX, cropY) */
  zoom: number;
};

export type SocialFrameProps = SocialFrameFields & {
  aspect: Aspect;
  imageUrl: string | null;
  /** true pixel size (aspect.width/height); scaled visually by the caller for preview */
  scale?: number;
};

/**
 * Single exportable social-post frame — brand guide section 06 "Social
 * Posts": full-bleed photo, OIO badge top-left, bottom vignette, corner
 * label bottom-right on the outer edge. Sized in real px at export
 * resolution (badge/label numbers below are guide px ÷ 1080 width — both
 * export sizes share that 1080 width, so cqw keeps them the same real size
 * across aspects, unlike the guide's on-page cqh mockup which only shares a
 * row height as a side-by-side display coincidence).
 *
 * The DOM this renders is exactly what html-to-image captures, so preview
 * and export can never drift.
 */
export const SocialFrame = React.forwardRef<HTMLDivElement, SocialFrameProps>(
  ({ aspect, imageUrl, fact, name, anchor, surface, cropX, cropY, zoom, scale = 1 }, ref) => {
    return (
      <div
        style={{
          width: aspect.width * scale,
          height: aspect.height * scale,
          overflow: "hidden",
        }}
      >
        <div
          ref={ref}
          style={{
            width: aspect.width,
            height: aspect.height,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            position: "relative",
            background: color.base.black,
            containerType: "size",
            overflow: "hidden",
          }}
        >
          {imageUrl && (
            // html-to-image captures this DOM node; Remotion does not render it.
            // eslint-disable-next-line @remotion/warn-native-media-tag
            <img
              src={imageUrl}
              alt={[fact, name].filter(Boolean).join(" — ") || "Uploaded photo"}
              crossOrigin="anonymous"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: `${cropX}% ${cropY}%`,
                transform: `scale(${zoom})`,
                transformOrigin: `${cropX}% ${cropY}%`,
                zIndex: 0,
              }}
            />
          )}

          {/* bottom vignette — consistent dark backdrop for the corner label regardless of the photo */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: "24cqh",
              background:
                "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.35) 45%, rgba(0,0,0,0.8) 100%)",
              zIndex: 1,
              pointerEvents: "none",
            }}
          />

          {/* OIO badge, top-left — identifies the channel */}
          <div style={{ position: "absolute", top: social.badgeOffset, left: social.badgeOffset, zIndex: 2 }}>
            <BrandCircle variant="wordmark" diameter={social.badgeDiameter} invert={surface === "light"}>
              OIO
            </BrandCircle>
          </div>

          {/* corner label — bottom-right, box on the outer edge */}
          <div style={{ position: "absolute", right: social.cornerLabelOffset, bottom: social.cornerLabelOffset, zIndex: 2 }}>
            <CornerLabel
              fact={fact}
              name={name}
              anchor={anchor}
              surface={surface}
              fontSize={social.cornerLabelFontSize}
              maxPartWidth={social.cornerLabelMaxPartWidth}
            />
          </div>
        </div>
      </div>
    );
  },
);
SocialFrame.displayName = "SocialFrame";
