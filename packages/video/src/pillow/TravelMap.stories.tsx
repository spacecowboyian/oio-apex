import type { Meta, StoryObj } from "@storybook/react-vite";
import { PillowExample } from "./PillowExample";

const meta: Meta<typeof PillowExample> = { title: "Video/Rendered Examples/Travel Map", component: PillowExample };
export default meta;
type Story = StoryObj<typeof PillowExample>;
export const Main: Story = {
  render: () => <PillowExample id="travel-map" label="KC to Lake Garnett · mileage visible" width={1920} height={1080} />,
};
export const NoMileage: Story = {
  render: () => <PillowExample id="travel-map-no-mileage" label="KC to Lake Garnett · mileage hidden" width={1920} height={1080} />,
};
