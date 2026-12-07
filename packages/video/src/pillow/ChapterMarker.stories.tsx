import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowClip } from "./PillowClip";

const meta: Meta<typeof PillowClip> = { title: "Pillow/Chapter Marker", component: PillowClip };
export default meta;
type Story = StoryObj<typeof PillowClip>;

export const Main: Story = { args: { component: "chapter-marker",
  props: { seq: 3, title: "Bleeding the brakes", holdSeconds: 3 },
  width: 1920, height: 1080 } };
