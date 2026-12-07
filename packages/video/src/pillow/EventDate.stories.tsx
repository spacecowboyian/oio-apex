import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowClip } from "./PillowClip";

const meta: Meta<typeof PillowClip> = { title: "Pillow/Event Date Tag", component: PillowClip };
export default meta;
type Story = StoryObj<typeof PillowClip>;

export const Main: Story = { args: { component: "event-date",
  props: { code: "KCRX", dateISO: "2026-07-19", holdSeconds: 3 },
  width: 1920, height: 1080 } };
