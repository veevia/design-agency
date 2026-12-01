import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { EvidenceTag } from "./EvidenceTag";

const meta = {
  title: "Shared Core/Components/Notifications and status/Evidence provenance tag",
  component: EvidenceTag,
  parameters: {
    a11y: { test: "error" },
  },
  args: {
    provenance: "observed",
    source: "Online sensor, 15:45",
  },
} satisfies Meta<typeof EvidenceTag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Observed: Story = {};

export const AllGrades: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 8 }}>
      <EvidenceTag provenance="observed" source="Online sensor, 15:45" />
      <EvidenceTag provenance="reported" source="Plant manager, call on 2 Nov" />
      <EvidenceTag provenance="assumed" source="Same as last quarter" />
      <EvidenceTag provenance="simulated" source="Demo dataset" />
      <EvidenceTag provenance="ai-draft" source="Summary generated from 4 sources" />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const label of ["Observed", "Reported", "Assumed", "Simulated data", "AI draft"]) {
      await expect(canvas.getByText(label)).toBeVisible();
    }
  },
};
