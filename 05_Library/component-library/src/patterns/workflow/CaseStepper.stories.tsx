import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CaseStepper } from "./CaseStepper";

const meta = {
  title: "Shared Core/Patterns/Multi-step case stepper",
  component: CaseStepper,
  args: {
    steps: [
      {
        id: "detect",
        title: "Signal detected",
        state: "complete",
        content: "The incoming signal was linked to the governing source.",
      },
      {
        id: "assess",
        title: "Evidence assessment",
        state: "complete",
        content: "Citations, market reach and confidence were recorded.",
      },
      {
        id: "decide",
        title: "Human decision",
        state: "current",
        content: "Select Release, Hold or Reject with a rationale.",
      },
      {
        id: "follow-up",
        title: "Follow-through",
        state: "upcoming",
        content: "Assign owners and carry the decision into the case record.",
      },
    ],
  },
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof CaseStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Workflow: Story = {};

export const HorizontalCaseFlow: Story = {
  args: {
    orientation: "horizontal",
  },
};

export const CompactCoAReview: Story = {
  args: {
    orientation: "horizontal",
    compact: true,
    ariaLabel: "CoA review progress",
    steps: [
      { id: "details", title: "CoA details", state: "complete" },
      { id: "validation", title: "AI validation", state: "current" },
      { id: "decision", title: "Your decision", state: "upcoming" },
    ],
  },
};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Loading case progress", skeletonRows: 4 },
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "Case progress could not be loaded",
      errorDescription:
        "The case ledger did not respond. Try again; recorded decisions are not affected.",
      onRetry: fn(),
    },
  },
};

export const Empty: Story = {
  args: {
    steps: [],
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No review steps defined",
      emptyDescription: "Choose a case template to set the review steps for this case.",
    },
  },
};
