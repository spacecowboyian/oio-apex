import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowExample } from "./PillowExample";

const meta: Meta<typeof PillowExample> = { title: "Video/Rendered Examples/Lower Third", component: PillowExample };
export default meta;
type Story = StoryObj<typeof PillowExample>;

export const ShortsUpperLabel: Story = {
  render: () => <PillowExample id="lower-third-shorts" label="Shorts upper label · spring entrance and reverse exit"
    width={1080} height={1920} />,
};
export const LandscapeLabel: Story = {
  render: () => <PillowExample id="lower-third-landscape" label="Landscape lower third"
    width={1920} height={1080} />,
};
