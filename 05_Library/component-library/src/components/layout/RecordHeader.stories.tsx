import { Button } from "@fluentui/react-components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { RecordHeader } from "./RecordHeader";

const meta = {
  title: "Shared Core/Components/Titles and headers/Record detail header with pager",
  component: RecordHeader,
  args: {
    title: "FIND-S-R02 · North Valley conductivity finding",
    caption: "Human review requested for the outside-limit reading.",
    breadcrumbs: [
      { id: "home", label: "Water operations", onSelect: fn() },
      { id: "feed", label: "Water quality", onSelect: fn() },
      { id: "record", label: "FIND-S-R02" },
    ],
    pager: {
      current: 2,
      total: 8,
      onPrevious: fn(),
      onNext: fn(),
    },
    actions: <Button appearance="primary">Review</Button>,
  },
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof RecordHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MiddleRecord: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Next record" }));
    await expect(args.pager?.onNext).toHaveBeenCalled();
  },
};

export const FirstRecord: Story = {
  args: {
    pager: {
      current: 1,
      total: 8,
      onPrevious: fn(),
      onNext: fn(),
    },
  },
};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Loading FIND-S-R02 details" },
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "Finding details unavailable",
      onRetry: fn(),
    },
  },
};

export const Empty: Story = {
  args: {
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No readings linked · attach the sensor trace",
    },
  },
};
