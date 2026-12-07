import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowClip } from "./PillowClip";

const meta: Meta<typeof PillowClip> = { title: "Pillow/Venue Tag", component: PillowClip };
export default meta;
type Story = StoryObj<typeof PillowClip>;

export const Main: Story = { args: { component: "venue-tag",
  props: { venue: "I-35 SPEEDWAY", location: "WINSTON, MISSOURI", holdSeconds: 3 },
  width: 1920, height: 1080 } };
