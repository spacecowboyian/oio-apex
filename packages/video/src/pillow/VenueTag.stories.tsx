import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowExample } from "./PillowExample";

const meta: Meta<typeof PillowExample> = { title: "Video/Rendered Examples/Venue Tag", component: PillowExample };
export default meta;
export const Main: StoryObj<typeof PillowExample> = {
  render: () => <PillowExample id="venue-tag" label="I-35 Speedway · Winston, Missouri" width={1920} height={1080} />,
};
