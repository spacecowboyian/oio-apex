import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowExample } from "./PillowExample";

const meta: Meta<typeof PillowExample> = { title: "Video/Rendered Examples/Event Date Tag", component: PillowExample };
export default meta;
export const Main: StoryObj<typeof PillowExample> = {
  render: () => <PillowExample id="event-date" label="KCRX · July 19, 2026" width={1920} height={1080} />,
};
