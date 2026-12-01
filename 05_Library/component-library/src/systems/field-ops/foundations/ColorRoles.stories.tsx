import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ColorRoles } from "../../../catalog/shared-core/ColorRoles";

const meta = {
  title: "Design Systems/Field Ops/Foundations/Color roles",
  component: ColorRoles,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof ColorRoles>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Roles: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Primary")).toBeVisible();
    await expect(canvasElement.querySelector('[data-design-profile="field-ops"]')).toBeInTheDocument();
  },
};
