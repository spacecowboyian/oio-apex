import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowClip } from "./PillowClip";

const meta: Meta<typeof PillowClip> = { title: "Pillow/Travel Map", component: PillowClip };
export default meta;
type Story = StoryObj<typeof PillowClip>;

export const Main: Story = { args: { component: "travel-map",
  props: { fromLabel: "KC", toLabel: "LAKE GARNETT", miles: 77,
    drawSeconds: 3.5, holdSeconds: 1.5, showMileage: true },
  width: 1920, height: 1080 } };

export const NoMileage: Story = { args: { component: "travel-map",
  props: { fromLabel: "KC", toLabel: "LAKE GARNETT", miles: 77,
    drawSeconds: 3.5, holdSeconds: 1.5, showMileage: false },
  width: 1920, height: 1080 } };
