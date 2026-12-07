import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowExample } from "./PillowExample";

const meta: Meta<typeof PillowExample> = {
  title: "Pillow/Caption Card",
  component: PillowExample,
  parameters: { docs: { description: { component:
    "These ready-made clips contain real Shorts footage and four timed captions drawn with Pillow. They load on a static Storybook host. Use the local studio to edit copy and compare a Remotion preview with a fresh Pillow export." } } },
};
export default meta;
type Story = StoryObj<typeof PillowExample>;

export const VerticalVideo: Story = {
  name: "Vertical video · four captions",
  render: () => <PillowExample id="caption-vertical" label="Real OIO footage · four frame-timed caption cards"
    width={1080} height={1920} />,
};

export const HorizontalVideo: Story = {
  name: "Horizontal video · four captions",
  render: () => <PillowExample id="caption-horizontal" label="Same footage adapted to 16:9 · four Pillow caption cards"
    width={1920} height={1080} />,
};
