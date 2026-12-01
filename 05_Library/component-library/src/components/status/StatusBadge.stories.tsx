import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusBadge } from "./StatusBadge";

const meta = {
  title: "Shared Core/Components/Notifications and status/Status pill badge",
  component: StatusBadge,
  args: {
    variant: "neutral",
    children: "Monitoring",
    dot: true,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof StatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};

export const Success: Story = {
  args: {
    variant: "success",
    children: "Verified",
  },
};

export const Warning: Story = {
  args: {
    variant: "warning",
    children: "Review needed",
  },
};

export const Danger: Story = {
  args: {
    variant: "danger",
    children: "Blocked",
  },
};

export const Ai: Story = {
  args: {
    variant: "ai",
    children: "AI proposal",
  },
};
