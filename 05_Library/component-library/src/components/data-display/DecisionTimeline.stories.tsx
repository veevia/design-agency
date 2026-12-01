import type { Meta, StoryObj } from "@storybook/react-vite";
import { DecisionTimeline } from "./DecisionTimeline";
import { fn } from "storybook/test";

const entries = [
  {
    id: "1",
    title: "AI validation completed",
    detail: "Three findings were raised from the CoA comparison.",
    actor: "Assistant",
    date: "Nov 20, 2026 · 08:42",
    state: "complete" as const,
  },
  {
    id: "2",
    title: "Human review requested",
    detail: "A mismatch in nitrate remains above the review threshold.",
    actor: "Quality reviewer",
    date: "Nov 20, 2026 · 09:10",
    state: "pending" as const,
  },
  {
    id: "3",
    title: "Awaiting supplier clarification",
    detail: "No new action is committed until the source is confirmed.",
    actor: "Case workflow",
    date: "Nov 20, 2026 · 09:12",
    state: "informational" as const,
  },
];

const meta = {
  title: "Shared Core/Components/Tables and lists/Audit decision timeline",
  component: DecisionTimeline,
  args: {
    entries,
  },
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof DecisionTimeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReviewHistory: Story = {};

export const Empty: Story = {
  args: {
    entries: [],
  },
};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Loading decision history" },
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "Decision history could not be loaded",
      errorDescription: "Recorded decisions are unavailable. Try again; nothing has been lost.",
      onRetry: fn(),
    },
  },
};
