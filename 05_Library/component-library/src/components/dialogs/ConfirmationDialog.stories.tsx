import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ConfirmationDialog } from "./ConfirmationDialog";

const onConfirm = fn();
const onCancel = fn();

const meta = {
  title: "Shared Core/Components/Cards and containers/Confirmation modal dialog",
  component: ConfirmationDialog,
  args: {
    open: true,
    title: "Archive this monitor?",
    children:
      "The monitor leaves the active list. Its existing findings remain available in archive.",
    confirmLabel: "Archive monitor",
    onConfirm,
    onCancel,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof ConfirmationDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};

export const Destructive: Story = {
  args: {
    title: "Delete this draft?",
    confirmLabel: "Delete draft",
    destructive: true,
    children:
      "This removes the draft from the local workspace. It does not change published records.",
  },
};

export const LargeForm: Story = {
  name: "Large form dialog",
  args: {
    size: "large",
    title: "Assess this certificate",
    confirmLabel: "Save assessment",
    children: (
      <div style={{ display: "grid", gap: 12 }}>
        <label style={{ display: "grid", gap: 4 }}>
          Outcome
          <select defaultValue="hold">
            <option value="release">Release the batch</option>
            <option value="hold">Hold for a second sample</option>
            <option value="reject">Reject the batch</option>
          </select>
        </label>
        <label style={{ display: "grid", gap: 4 }}>
          Rationale
          <textarea rows={4} defaultValue="Sulfate is 4% above the specification; the supplier certificate and our lab result disagree." />
        </label>
      </div>
    ),
  },
};
