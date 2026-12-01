import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { layoutGateWidths } from "../../../.storybook/layout-gate";
import { AccessibilityAndResponsive, accessibilityContracts } from "./AccessibilityAndResponsive";

const meta = {
  title: "Shared Core/Core contracts/Accessibility and responsive",
  component: AccessibilityAndResponsive,
  parameters: {
    // Generated from the contract list and the layout gate's widths.
    visual: false,
    layout: "padded",
  },
} satisfies Meta<typeof AccessibilityAndResponsive>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Contract: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "Accessibility and responsive" })).toBeVisible();
    const rows = canvas.getAllByRole("table").flatMap((table) => within(table).getAllByRole("row").slice(1));
    await expect(rows).toHaveLength(accessibilityContracts.length);
    // The page quotes the widths the layout gate actually measures.
    await expect(canvas.getByRole("table", { name: "Checked on every story rules" })).toHaveTextContent(
      layoutGateWidths.join(", "),
    );
    await expect(canvas.getByText("StatusBadge requires a label; review")).toBeVisible();
  },
};
