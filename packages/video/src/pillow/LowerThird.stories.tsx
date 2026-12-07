import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowClip } from "./PillowClip";
import shorts from "../../shorts-reference.json";

const meta: Meta<typeof PillowClip> = { title: "Pillow/Lower Third", component: PillowClip };
export default meta;
type Story = StoryObj<typeof PillowClip>;

export const ShortsUpperLabel: Story = {
  args: { component: "lower-third", props: shorts.lowerThird,
    width: shorts.frame.width, height: shorts.frame.height },
};

export const Main: Story = {
  args: { component: "lower-third", props: { fact: "85 MR2", name: "GOBLIN",
    anchor: "right", surface: "dark", holdSeconds: 3 },
  width: 1920, height: 1080 },
};
