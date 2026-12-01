import { Button } from "@fluentui/react-components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { EmptyState } from "./EmptyState";

const meta = {
  title: "Shared Core/Components/Notifications and status/Empty state card",
  component: EmptyState,
  args: {
    title: "No matching signals",
    caption: "Try a different filter or broaden the review scope.",
    badge: "NO RESULTS",
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoResults: Story = {
  args: {
    action: <Button onClick={fn()}>Clear filters</Button>,
  },
};

export const FirstRun: Story = {
  args: {
    title: "No monitors yet",
    caption: "Create a monitor to start collecting signals for review.",
    badge: "GET STARTED",
    action: (
      <Button appearance="primary" onClick={fn()}>
        Create monitor
      </Button>
    ),
  },
};
