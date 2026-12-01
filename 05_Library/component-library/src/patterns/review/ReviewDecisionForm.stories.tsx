import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { ReviewDecisionForm } from "./ReviewDecisionForm";

const onSubmit = fn();

const meta = {
  title: "Shared Core/Patterns/Review decision form",
  component: ReviewDecisionForm,
  args: {
    decisions: [
      { id: "release", label: "Release", description: "The evidence supports moving forward." },
      { id: "hold", label: "Hold", description: "Pause while a specific gap is resolved." },
      { id: "reject", label: "Reject", description: "The evidence does not support the proposal." },
    ],
    requiredEvidence: ["certificate match", "market impact"],
    onSubmit,
  },
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof ReviewDecisionForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Pending: Story = {
  name: "Interactive decision and rationale",
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /^Hold/ }));
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Decision rationale" }),
      "One certificate remains unreadable and requires a human check.",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Record decision" }));
    await expect(onSubmit).toHaveBeenCalled();
  },
};

export const RecordingBusyState: Story = {
  name: "Busy saving state",
  args: { busy: true },
};
