import {
  Badge,
  Button,
  Input,
} from "@fluentui/react-components";
import {
  ChartMultiple20Regular,
  DataArea20Regular,
  FolderOpen20Regular,
  Globe20Regular,
  Sparkle20Regular,
} from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { WorkspaceShell } from "./WorkspaceShell";
import { PageHero } from "./PageHero";

function ShellGallery() {
  const [compact, setCompact] = useState(false);
  const items = [
    { id: "findings", section: "hub", label: "Findings", icon: <Sparkle20Regular />, active: true, count: 4 },
    { id: "watch", section: "hub", label: "Detection", icon: <Globe20Regular /> },
    { id: "cases", section: "work", label: "Strategy cases", icon: <FolderOpen20Regular />, count: 3 },
    { id: "data", section: "work", label: "Data sources", icon: <DataArea20Regular /> },
  ];

  return (
    <WorkspaceShell
      brand={<strong>Assistant · Risk hub</strong>}
      sections={[
        { id: "hub", label: "Intelligence hub" },
        { id: "work", label: "Workspaces" },
      ]}
      items={items}
      compact={compact}
      onToggleRail={() => setCompact((value) => !value)}
      topbar={<Input aria-label="Search" placeholder="Search signals, cases and sources" />}
      topbarEnd={<Badge appearance="tint" color="success">Live</Badge>}
    >
      <div style={{ padding: 24 }}>
        <PageHero
          eyebrow="Risk hub"
          title="Finding review"
          caption="Review the evidence, compare the signal and decide what happens next."
          status={<Badge appearance="tint" color="warning">1 waits for decision</Badge>}
        />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
          <div style={{ padding: 24, border: "1px solid var(--color-line)", background: "var(--color-surface)" }}>
            <ChartMultiple20Regular />
            <h2>Monitor</h2>
            <p>Operational rows and evidence strips live here.</p>
          </div>
          <div style={{ padding: 24, border: "1px solid var(--color-line)", background: "var(--color-surface)" }}>
            <Button appearance="primary">Open review</Button>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}

const meta = {
  title: "Shared Core/Components/Navigation/App shell and mobile drawer",
  component: ShellGallery,
  parameters: {
    layout: "fullscreen",
    a11y: { test: "error" },
  },
} satisfies Meta<typeof ShellGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Wide: Story = {};

type ViewportBridge = (width: number, height: number) => Promise<void>;
const viewport = () => (globalThis as { __workspaceLayoutViewport?: ViewportBridge }).__workspaceLayoutViewport;

/** At 900 px and below the rail waits behind the menu button instead of covering the page. */
export const PhoneDrawer: Story = {
  name: "Phone, navigation drawer",
  play: async ({ canvas }) => {
    const resize = viewport();
    if (!resize) return;
    await resize(390, 800);
    try {
      const menu = await canvas.findByRole("button", { name: "Open navigation" });
      await expect(menu).toHaveAttribute("aria-expanded", "false");
      await expect(canvas.queryByRole("navigation")).toBeNull();
      await expect(canvas.getByRole("heading", { name: "Finding review" })).toBeVisible();
      await userEvent.click(menu);
      await expect(canvas.getByRole("button", { name: "Close navigation" })).toHaveAttribute("aria-expanded", "true");
      const nav = canvas.getByRole("navigation");
      await expect(nav).toBeVisible();
      // Focus moves into the open drawer before Escape can close it.
      await waitFor(() => expect(nav.contains(document.activeElement)).toBe(true));
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(canvas.getByRole("button", { name: "Open navigation" })).toHaveFocus());
      await expect(canvas.queryByRole("navigation")).toBeNull();
    } finally {
      await resize(1024, 900);
    }
  },
};
