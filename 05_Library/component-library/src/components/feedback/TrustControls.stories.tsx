import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import {
  ConfirmOverrideFlag,
  FeedbackTrio,
  WhyExplain,
} from "./TrustControls";

const feedback = fn();
const decision = fn();

function TrustControlsGallery() {
  return (
    <div style={{ display: "grid", gap: 24, maxWidth: 880 }}>
      <FeedbackTrio onChange={feedback} />
      <ConfirmOverrideFlag onAction={decision} />
      <WhyExplain
        agents={["AGT-11", "AGT-14", "AGT-20"]}
        criticState="pass"
        scoreBreakdown={[
          { label: "Evidence", value: 96 },
          { label: "Grounding", value: 91 },
          { label: "Freshness", value: 84 },
        ]}
        citations={[
          { id: "c1", label: "Regulatory notice", source: "Source system" },
          { id: "c2", label: "Supplier record", source: "Internal platform" },
          { id: "c3", label: "Prior case", source: "Knowledge hub" },
        ]}
      />
    </div>
  );
}

const meta = {
  title: "Shared Core/Components/Notifications and status/AI trust and override controls",
  component: TrustControlsGallery,
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof TrustControlsGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gallery: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Agree" }));
    await expect(feedback).toHaveBeenCalledWith("agree");
    await userEvent.click(canvas.getByRole("button", { name: "Override suggestion" }));
    await expect(decision).toHaveBeenCalledWith("override");
  },
};

// The explanation panel is collapsed by default; open it to show its state.
function expandWhy(text: string): Story["play"] {
  return async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Why this output?" }));
    await waitFor(() => expect(canvas.getByText(text)).toBeVisible());
  };
}

export const WhyExplainLoading: Story = {
  name: "Why explain · Loading",
  render: () => (
    <WhyExplain
      agents={[]}
      criticState="pass"
      citations={[]}
      dataState="loading"
      dataStateDetails={{ loadingLabel: "Loading the explanation and citations" }}
    />
  ),
  play: expandWhy("Loading the explanation and citations"),
};

export const WhyExplainError: Story = {
  name: "Why explain · Error",
  render: () => (
    <WhyExplain
      agents={[]}
      criticState="pass"
      citations={[]}
      dataState="error"
      dataStateDetails={{
        errorTitle: "The explanation could not be loaded",
        errorDescription:
          "The critic service did not return its check. Try again before relying on this output.",
        onRetry: fn(),
      }}
    />
  ),
  play: expandWhy("The explanation could not be loaded"),
};

export const WhyExplainEmpty: Story = {
  name: "Why explain · Empty",
  render: () => (
    <WhyExplain
      agents={[]}
      criticState="pass"
      citations={[]}
      dataState="empty"
      dataStateDetails={{
        emptyTitle: "No explanation recorded for this output",
        emptyDescription:
          "Regenerate the answer with citations turned on, or flag it for human review.",
      }}
    />
  ),
  play: expandWhy("No explanation recorded for this output"),
};
