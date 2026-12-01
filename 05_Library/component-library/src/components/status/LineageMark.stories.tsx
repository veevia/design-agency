import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { LineageLegend, LineageMark } from "./LineageMark";

const meta = {
  title: "Shared Core/Components/Notifications and status/Data lineage dot and legend",
  component: LineageMark,
  args: { kind: "input", children: "facilities.csv" },
} satisfies Meta<typeof LineageMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SourceData: Story = {
  name: "Source data",
};

export const LabelsAndLegend: Story = {
  name: "Labels and legend",
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
        <LineageMark kind="input">Raw plant inputs</LineageMark>
        <LineageMark kind="ai">Computed and AI outputs</LineageMark>
        <LineageMark kind="human">Review ledger</LineageMark>
      </div>
      <LineageLegend />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Computed and AI outputs")).toBeVisible();
    const legend = canvas.getByRole("list", { name: "Where figures come from" });
    await expect(within(legend).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Source data",
      "AI output",
      "Human decision",
    ]);
  },
};

export const MarkWithoutText: Story = {
  name: "Mark without text",
  args: { kind: "ai", children: undefined },
  play: async ({ canvasElement }) => {
    // A bare mark still names its meaning for assistive technology.
    await expect(canvasElement).toHaveTextContent("AI output");
    await expect(canvasElement.querySelector("[data-lineage='ai']")).toBeInTheDocument();
  },
};
