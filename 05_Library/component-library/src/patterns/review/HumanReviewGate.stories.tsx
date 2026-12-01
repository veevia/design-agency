import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ComponentProps } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { HumanReviewGate } from "./HumanReviewGate";

const onApprove = fn();
const onRequestChanges = fn();

const meta = {
  title: "Shared Core/Patterns/Human review and approval gate",
  component: HumanReviewGate,
  args: {
    title: "Approve component promotion?",
    summary:
      "The component passed its stories and a11y checks. Confirm that its first project consumer matches the documented contract.",
    state: "pending",
    evidence: [
      {
        label: "Coverage",
        value: "Default, empty, error and narrow states",
        source: "Storybook",
      },
      {
        label: "First consumer",
        value: "Workflow Builder",
        source: "observed",
      },
      {
        label: "Confidence",
        value: "0.91",
        source: "reported",
      },
    ],
    onApprove,
    onRequestChanges,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof HumanReviewGate>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Pending: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Approve" }));
    await expect(onApprove).toHaveBeenCalled();
  },
};

// Approving starts a request; the gate stays put until the decision is recorded.
function RecordingDemo(args: ComponentProps<typeof HumanReviewGate>) {
  const [busy, setBusy] = useState(false);
  return (
    <HumanReviewGate
      {...args}
      busy={busy}
      onApprove={() => {
        setBusy(true);
        onApprove();
      }}
    />
  );
}

export const RecordingDecision: Story = {
  name: "Recording the decision",
  render: (args) => <RecordingDemo {...args} />,
  play: async ({ canvas }) => {
    const approve = canvas.getByRole("button", { name: "Approve" });
    await userEvent.click(approve);
    await expect(onApprove).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole("status")).toHaveTextContent("Recording decision…");
    // Still the same focused element, now inert: a second press does nothing.
    await expect(approve).toBeInTheDocument();
    await expect(approve).toHaveFocus();
    await expect(approve).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    await expect(onApprove).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole("button", { name: "Request changes" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  },
};

export const Approved: Story = {
  args: {
    state: "approved",
  },
};

export const ChangesRequested: Story = {
  args: {
    state: "changes-requested",
  },
};

export const Blocked: Story = {
  args: {
    state: "blocked",
  },
};

// Approval must stay unavailable until the reviewer can see the evidence.
const approvalLocked: Story["play"] = async ({ canvas }) => {
  await expect(canvas.queryByRole("button", { name: "Approve" })).toBeNull();
};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Loading the evidence for this review" },
  },
  play: approvalLocked,
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "Review evidence could not be loaded",
      errorDescription:
        "The evidence store did not respond. Approval stays locked until the evidence loads.",
      onRetry: fn(),
    },
  },
  play: approvalLocked,
};

export const Empty: Story = {
  args: {
    evidence: [],
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No evidence attached to this proposal",
      emptyDescription:
        "Attach the story coverage, a11y results and first consumer before asking for approval.",
    },
  },
  play: approvalLocked,
};
