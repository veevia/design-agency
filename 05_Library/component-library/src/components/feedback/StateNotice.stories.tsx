import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { StateNotice } from "./StateNotice";

const meta = {
  title: "Shared Core/Components/Notifications and status/Inline banner notice",
  component: StateNotice,
  tags: ["autodocs"],
  args: {
    tone: "info",
    title: "Ready for review",
    description: "The proposed output is waiting for a human decision.",
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof StateNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};

export const Success: Story = {
  args: {
    tone: "success",
    title: "Check complete",
    description: "The requested verification passed.",
  },
};

export const Warning: Story = {
  args: {
    tone: "warning",
    title: "Human input required",
    description: "Review the assumption before the agent continues.",
  },
};

export const Error: Story = {
  args: {
    tone: "error",
    title: "The update could not be verified",
    description: "No persistent result was created. Inspect the reported failure.",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("The update could not be verified"),
    ).toBeVisible();
  },
};
