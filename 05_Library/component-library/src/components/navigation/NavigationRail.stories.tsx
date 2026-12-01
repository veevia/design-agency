import {
  Board20Regular,
  DocumentSearch20Regular,
  Settings20Regular,
  Signature20Regular,
} from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "@fluentui/react-components";
import { expect, userEvent } from "storybook/test";
import { NavigationRail, type NavigationRailItem } from "./NavigationRail";

const sections = [
  { id: "work", label: "Work" },
  { id: "admin", label: "Administration" },
];

function RailDemo({ compact }: { compact?: boolean }) {
  const [active, setActive] = useState("feed-new");
  const select = (id: string) => setActive(id);
  const items: NavigationRailItem[] = [
    { id: "overview", label: "Overview", section: "work", icon: <Board20Regular />, active: active === "overview", onSelect: select },
    {
      id: "feed",
      label: "Signal feed",
      section: "work",
      icon: <DocumentSearch20Regular />,
      count: 16,
      children: [
        { id: "feed-new", label: "New", count: 12, active: active === "feed-new", onSelect: select },
        { id: "feed-review", label: "In review", count: 4, active: active === "feed-review", onSelect: select },
        { id: "feed-archive", label: "Archive", disabled: true },
      ],
    },
    { id: "cases", label: "Cases", section: "work", icon: <Signature20Regular />, count: 7, active: active === "cases", onSelect: select },
    { id: "settings", label: "Settings", section: "admin", icon: <Settings20Regular />, disabled: true },
  ];
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 16 }}>
      <div style={{ width: compact ? 64 : "min(280px, 100%)" }}>
        <NavigationRail sections={sections} items={items} compact={compact} />
      </div>
      <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
        <p style={{ margin: 0 }}>Current page: {active}</p>
        <Button size="small" onClick={() => setActive("feed-new")}>
          Show new signals
        </Button>
      </div>
    </div>
  );
}

const meta = {
  title: "Shared Core/Components/Navigation/Sidebar navigation rail",
  component: RailDemo,
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof RailDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NestedAndDisabled: Story = {
  play: async ({ canvas }) => {
    const feed = canvas.getByRole("button", { name: /Signal feed/ });
    await expect(feed).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("button", { name: /^New/ })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "Archive" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(canvas.getByRole("button", { name: /In review/ }));
    await expect(canvas.getByText("Current page: feed-review")).toBeVisible();
    // A group with a count still shows its expand chevron next to the count.
    await expect(feed).toHaveTextContent("16");
    await expect(feed.querySelectorAll("svg")).toHaveLength(2);
    await userEvent.click(feed);
    await expect(feed).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("button", { name: /In review/ })).not.toBeInTheDocument();

    // Navigating into the collapsed group from elsewhere reveals the new page.
    await userEvent.click(canvas.getByRole("button", { name: "Show new signals" }));
    await expect(feed).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("button", { name: /^New/ })).toHaveAttribute("aria-current", "page");
  },
};

export const Compact: Story = {
  args: { compact: true },
};
