import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { EvidenceTag } from "../status/EvidenceTag";
import { FactList } from "./FactList";

const meta = {
  title: "Shared Core/Components/Tables and lists/Key-value fact list",
  component: FactList,
  parameters: {
    a11y: { test: "error" },
  },
  args: {
    ariaLabel: "Site facts",
    items: [
      { id: "site", label: "Site", value: "North valley bottling site" },
      { id: "basin", label: "Water basin", value: "Upper river basin", hint: "Shared with 3 other users" },
      { id: "stress", label: "Baseline water stress", value: "High (3.4 of 5)" },
      {
        id: "withdrawal",
        label: "Annual withdrawal",
        value: "412 ML",
        hint: <EvidenceTag provenance="observed" source="Meter export, Oct" />,
      },
      { id: "updated", label: "Last assessed", value: "14 Oct 2026" },
    ],
  },
} satisfies Meta<typeof FactList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Grid: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("term")).toHaveLength(5);
    await expect(canvas.getByText("High (3.4 of 5)")).toBeVisible();
  },
};

export const Inline: Story = {
  args: { layout: "inline" },
};

export const Stacked: Story = {
  args: { layout: "stacked" },
};
