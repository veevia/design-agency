import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SourceFreshness } from "./SourceFreshness";

const meta = {
  title: "Shared Core/Components/Notifications and status/Data freshness badge",
  component: SourceFreshness,
  args: {
    source: "Water data platform",
    asOf: "Nov 20, 2026",
    itemCount: 6,
    mode: "example",
    freshness: "current",
    note: "Simulated AI hypotheses; no live request was made.",
    onDetails: fn(),
  },
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof SourceFreshness>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CurrentExample: Story = {};

export const StaleSnapshot: Story = {
  args: {
    source: "Water data snapshot",
    mode: "snapshot",
    freshness: "stale",
    asOf: "Oct 31, 2026",
    note: "Reload a newer export before making an operational decision.",
  },
};

export const DemoData: Story = {
  args: {
    source: "Water operations CSV register",
    mode: "demo",
    freshness: "unknown",
    itemCount: 16,
    note: "Synthetic plant operator records for the prototype only.",
  },
};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Checking water data freshness" },
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "Freshness could not be checked",
      onRetry: fn(),
    },
  },
};

export const Empty: Story = {
  args: {
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No export loaded · upload a water data snapshot",
    },
  },
};
