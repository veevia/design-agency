import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { StatusBadge } from "../status/StatusBadge";
import { SourceCard } from "./SourceCard";

const meta = {
  title: "Shared Core/Components/Cards and containers/Evidence source card",
  component: SourceCard,
  args: {
    source: {
      id: "regulation-123",
      title: "Draft residue guidance changes the review threshold",
      excerpt:
        "The draft text changes the trigger condition for monitoring and requires a cited human review.",
      publisher: "Regulatory source",
      date: "Nov 20",
      badge: (
        <StatusBadge variant="success" size="small">
          High trust
        </StatusBadge>
      ),
    },
    onOpen: fn(),
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof SourceCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open source" }));
    await expect(args.onOpen).toHaveBeenCalledOnce();
    await expect(args.onOpen).toHaveBeenCalledWith(
      expect.objectContaining({ id: "regulation-123" }),
    );
  },
};

export const Selected: Story = {
  args: {
    source: {
      ...meta.args.source,
      selected: true,
    },
  },
};

export const Compact: Story = {
  args: {
    compact: true,
  },
};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: {
      loadingLabel: "Loading the source excerpt and publisher",
      skeletonRows: 2,
    },
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "Source preview could not be loaded",
      errorDescription:
        "The regulatory source did not return its excerpt. Try again, or open the original document.",
      onRetry: fn(),
    },
  },
};

export const Empty: Story = {
  args: {
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No excerpt captured",
      emptyDescription:
        "Open the source and highlight the governing passage so reviewers can cite it.",
    },
  },
};
