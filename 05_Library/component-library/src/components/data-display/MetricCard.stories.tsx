import { Button } from "@fluentui/react-components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { MetricCard } from "./MetricCard";

const meta = {
  title: "Shared Core/Components/Cards and containers/KPI metric card",
  component: MetricCard,
  args: {
    label: "Active cases",
    value: 12,
    deltaPct: 8,
    sparkline: [8, 9, 9, 10, 10, 11, 12],
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof MetricCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Risk: Story = {
  args: {
    label: "High-risk signals",
    value: 8,
    accent: "danger",
    deltaPct: 3,
    deltaTone: "danger",
    sparkline: [3, 4, 5, 4, 6, 7, 8],
  },
};

export const DecreasingExposure: Story = {
  args: {
    label: "Revenue exposure",
    value: 145,
    unit: "M",
    accent: "success",
    deltaPct: -12,
    deltaTone: "success",
    deltaLabel: "less exposure vs prior period",
    sparkline: [180, 172, 169, 160, 154, 149, 145],
  },
};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Loading active case count" },
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "Case count unavailable",
      onRetry: fn(),
    },
  },
};

export const Empty: Story = {
  args: {
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No cases yet · open one from a signal",
    },
  },
};

export const OpensRecords: Story = {
  name: "Opens the records behind it",
  args: {
    label: "Plants above target",
    value: "3",
    unit: "of 14",
    note: "North Valley, Corona and Ontario exceeded the water-use target this month.",
    openLabel: "Open plants",
    onOpen: fn(),
  },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open plants: Plants above target" }));
    await expect(args.onOpen).toHaveBeenCalledOnce();
  },
};

function ArrivingTrend() {
  const [points, setPoints] = useState<number[]>([]);
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 320 }}>
      <MetricCard label="Active cases" value={12} sparkline={points} />
      <Button onClick={() => setPoints(points.length ? [] : [8, 9, 9, 10, 12])}>
        {points.length ? "Clear trend" : "Load trend"}
      </Button>
    </div>
  );
}

export const TrendArrivesLater: Story = {
  name: "Trend data arrives after mount",
  render: () => <ArrivingTrend />,
  play: async ({ canvas, canvasElement }) => {
    // The sparkline is decorative (inert, aria-hidden), so find it by structure.
    const trend = () => canvasElement.querySelector("span[inert] svg");
    await expect(trend()).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Load trend" }));
    await waitFor(() => expect(trend()).not.toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Clear trend" }));
    await waitFor(() => expect(trend()).toBeNull());
    await expect(canvas.getByText("Active cases")).toBeVisible();
  },
};
