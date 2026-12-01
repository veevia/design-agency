import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { ConnectionGate } from "./ConnectionGate";

const workspaces = [
  {
    id: "midwest",
    name: "Midwest Beverage Operations",
    shortLabel: "MIDWEST",
    plantCount: 8,
    location: "North America OU · Grand Rapids (MW-01)",
    description: "Water use, production and conductivity readings through Jul 2026.",
    badge: "8 plants",
  },
  {
    id: "valle",
    name: "Valle Beverage Partners",
    shortLabel: "VALLE",
    plantCount: 5,
    location: "Latin America OU · Toluca (VB-01)",
    description: "Water use and source-quality samples for the Mexico pilot.",
  },
  {
    id: "cps",
    name: "CPS Operations",
    shortLabel: "CPS",
    plantCount: 3,
    location: "Sanand ZLD (CPS-01)",
    description: "Water recovery, treatment and zero-liquid-discharge evidence.",
  },
];

const steps = [
  {
    id: "open",
    label: "Opening the workspace",
    state: "complete" as const,
    detail: "MIDWEST selected and available.",
  },
  {
    id: "load",
    label: "Loading plants and water data",
    state: "running" as const,
    detail: "Reading 5,840 daily rows and conductivity events.",
  },
  {
    id: "rules",
    label: "Running water-use rules",
    state: "waiting" as const,
  },
  {
    id: "check",
    label: "Checking the tables against each other",
    state: "waiting" as const,
  },
];

function InteractiveConnectionGate() {
  const [selectedId, setSelectedId] = useState("midwest");
  const selected = workspaces.find((workspace) => workspace.id === selectedId);
  const [connected, setConnected] = useState(false);
  const onConnect = fn();

  return (
    <ConnectionGate
      title="Choose your plant operator"
      description="Open a plant operator workspace to see its plants, signals and cases."
      workspaces={workspaces}
      selectedId={selectedId}
      state={connected ? "connected" : "idle"}
      onSelect={setSelectedId}
      onConnect={() => {
        onConnect(selectedId);
        setConnected(true);
      }}
      onContinue={fn()}
      onDisconnect={() => setConnected(false)}
      connectLabel={`Connect ${selected?.shortLabel ?? "workspace"}`}
    />
  );
}

const meta = {
  title: "Shared Core/Patterns/Workspace connection gate",
  component: InteractiveConnectionGate,
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof InteractiveConnectionGate>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ChooseWorkspace: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /VALLE/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Connect VALLE" }));
    await expect(canvas.getByText("VALLE connected")).toBeVisible();
  },
};

export const Connecting: Story = {
  render: () => (
    <ConnectionGate
      workspaces={workspaces}
      selectedId="midwest"
      state="connecting"
      steps={steps}
      onSelect={fn()}
      onConnect={fn()}
      connectLabel="Connect MIDWEST"
    />
  ),
};

export const Error: Story = {
  render: () => (
    <ConnectionGate
      workspaces={workspaces}
      selectedId="midwest"
      state="error"
      error="The source file did not match the required facility_id column."
      onSelect={fn()}
      onConnect={fn()}
      connectLabel="Retry connection"
    />
  ),
};

export const Connected: Story = {
  render: () => (
    <ConnectionGate
      workspaces={workspaces}
      selectedId="midwest"
      state="connected"
      onSelect={fn()}
      onContinue={fn()}
      onDisconnect={fn()}
    />
  ),
};
