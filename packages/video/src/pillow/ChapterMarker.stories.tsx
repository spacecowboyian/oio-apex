import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowExample } from "./PillowExample";

const meta: Meta<typeof PillowExample> = { title: "Video/Rendered Examples/Chapter Marker", component: PillowExample };
export default meta;
export const Main: StoryObj<typeof PillowExample> = {
  render: () => <PillowExample id="chapter-marker" label="03 · Bleeding the brakes" width={1920} height={1080} />,
};
