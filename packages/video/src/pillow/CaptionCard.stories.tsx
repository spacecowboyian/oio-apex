import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowClip } from "./PillowClip";
import shorts from "../../shorts-reference.json";

const meta: Meta<typeof PillowClip> = { title: "Pillow/Caption Card", component: PillowClip };
export default meta;
type Story = StoryObj<typeof PillowClip>;

const captionFrames = Math.round(shorts.caption.end * shorts.frame.fps) -
  Math.round(shorts.caption.start * shorts.frame.fps);

export const ShortsCaption: Story = {
  args: { component: "caption-card", props: {
    text: shorts.caption.text, fontSizePx: shorts.caption.fontSizePx,
    bottomOffsetPx: shorts.caption.bottomOffsetPx,
    holdSeconds: captionFrames / shorts.frame.fps,
  }, width: shorts.frame.width, height: shorts.frame.height },
};

export const Main: Story = {
  args: { component: "caption-card", props: {
    text: "Yeah and then I ran right into that cow.", holdSeconds: 2.5,
  }, width: 1920, height: 1080 },
};
