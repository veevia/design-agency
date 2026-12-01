import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import { CountTabs, type CountTab } from "./CountTabs";

const tabs: CountTab[] = [
  { id: "new", label: "New", count: 12 },
  { id: "review", label: "In review", count: 4 },
  { id: "decided", label: "Decided", count: 31 },
  { id: "archived", label: "Archived", count: 1 },
  { id: "shared", label: "Shared with me" },
];

function FeedTabs() {
  const [value, setValue] = useState("new");
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <CountTabs
        tabs={tabs}
        value={value}
        onChange={setValue}
        ariaLabel="Signal feed"
        itemNoun="signal"
      />
      <p>Selected: {value}</p>
    </div>
  );
}

const meta = {
  title: "Shared Core/Components/Navigation/Tabs with item counts",
  component: FeedTabs,
  parameters: {
    a11y: {
      test: "error",
      // Fluent Tabster focus-trap dummies are aria-hidden by design.
      context: { exclude: [["[data-tabster-dummy]"]] },
    },
  },
} satisfies Meta<typeof FeedTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignalFeed: Story = {
  name: "Interactive tab selection",
  play: async ({ canvas }) => {
    const review = canvas.getByRole("tab", { name: /^In review\s*\(4 signals\)$/ });
    await userEvent.click(review);
    await expect(review).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tab", { name: /^Archived\s*\(1 signal\)$/ })).toBeVisible();
    await expect(canvas.getByText("Selected: review")).toBeVisible();
  },
};

export const WithZeroAndDisabled: Story = {
  name: "Zero count and disabled tab",
  render: () => {
    function DisabledDemo() {
      const [value, setValue] = useState("open");
      return (
        <CountTabs
          ariaLabel="Queue states"
          itemNoun="record"
          value={value}
          onChange={setValue}
          tabs={[
            { id: "open", label: "Needs review", count: 5 },
            { id: "blocked", label: "Needs action", count: 0 },
            { id: "locked", label: "Restricted archive", count: 2, disabled: true },
          ]}
        />
      );
    }
    return <DisabledDemo />;
  },
};
