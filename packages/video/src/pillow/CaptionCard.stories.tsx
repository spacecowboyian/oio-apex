import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowExample } from "./PillowExample";

const meta: Meta<typeof PillowExample> = {
  title: "Video/Rendered Examples/Caption Card",
  component: PillowExample,
  parameters: { docs: { description: { component:
    "These ready-made clips contain real Shorts footage and four timed captions drawn with Pillow. They load on a static Storybook host. Use Video/Local Studio to edit copy and compare the interactive preview with a fresh Pillow export." } } },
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
  render: () => <PillowExample id="caption-horizontal" label="16:9 caption sizing and width under review in Apex issue #69"
    width={1920} height={1080} />,
};
