import { Button, Select } from "@fluentui/react-components";
import { Add20Regular } from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StatusBadge } from "../status/StatusBadge";
import { PageHeader } from "./PageHeader";

const meta = {
  title: "Shared Core/Components/Titles and headers/Page header",
  component: PageHeader,
  args: {
    eyebrow: "Intelligence workspace",
    title: "Signal review",
    caption: "Review the evidence, compare the signal and decide what happens next.",
    status: (
      <StatusBadge variant="success" dot>
        Live
      </StatusBadge>
    ),
    actions: (
      <>
        <Button onClick={fn()}>Share</Button>
        <Button appearance="primary" icon={<Add20Regular />} onClick={fn()}>
          New monitor
        </Button>
      </>
    ),
  },
  parameters: {
    layout: "fullscreen",
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithSecondaryControls: Story = {
  args: {
    secondary: (
      <StatusBadge variant="info">
        12 active signals
      </StatusBadge>
    ),
    secondaryActions: (
      <Select aria-label="Review period" defaultValue="7d">
        <option value="24h">Last 24 hours</option>
        <option value="7d">Last 7 days</option>
        <option value="30d">Last 30 days</option>
      </Select>
    ),
  },
};
