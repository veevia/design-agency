import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { DataLineageFlow } from "./DataLineageFlow";
import { ProcessStageFlow } from "./ProcessStageFlow";

const stages = [
  {
    id: "inlet",
    title: "Inlet",
    entity: "Shared plant totals",
    summary: "Water enters the site from the assigned municipal or groundwater source.",
    status: "clear" as const,
    note: "The prototype reads this stage through monthly and hourly totals.",
    sources: [
      { id: "intake", label: "facility intake", state: "clear" as const, detail: "meter_hourly" },
      { id: "quality", label: "source quality", state: "review" as const, detail: "online sensor" },
    ],
  },
  {
    id: "treatment",
    title: "RO treatment",
    entity: "Primary RO permeate",
    summary: "Conductivity readings distinguish feed, primary RO and recovery RO channels.",
    status: "review" as const,
    note: "North Valley has one episode above the operating limit.",
    sources: [
      { id: "sensor", label: "conductivity readings", state: "review" as const, detail: "every minute" },
      { id: "lab", label: "lab sample", state: "missing" as const, detail: "not supplied" },
    ],
  },
  {
    id: "production",
    title: "Production",
    entity: "Product output",
    summary: "Water use is normalized against production to calculate the ratio.",
    status: "clear" as const,
    sources: [
      { id: "production", label: "daily production", state: "clear" as const, detail: "5,840 rows" },
      { id: "wur", label: "WUR calculation", state: "clear" as const, detail: "192 plant-months" },
    ],
  },
  {
    id: "decision",
    title: "Human decision",
    entity: "Review ledger",
    summary: "A person accepts, watches or closes the AI proposal with a rationale.",
    status: "unknown" as const,
    sources: [
      { id: "proposal", label: "AI proposal", state: "review" as const, detail: "5 findings" },
      { id: "review", label: "human review", state: "unknown" as const, detail: "2 waiting" },
    ],
  },
];

const lineage = [
  {
    id: "inputs",
    title: "Files",
    kind: "Input",
    nodes: [
      {
        id: "facilities",
        title: "facilities.csv",
        subtitle: "Plant register and baseline",
        state: "ready" as const,
        count: "8 rows",
        fields: ["facility_id", "expected_water_ratio"],
      },
      {
        id: "water",
        title: "monthly_water_usage.csv",
        subtitle: "Production and water by month",
        state: "ready" as const,
        count: "192 rows",
        fields: ["month", "water_used_kl", "production_kl"],
      },
      {
        id: "quality",
        title: "conductivity_readings.csv.gz",
        subtitle: "Online sensor readings",
        state: "partial" as const,
        count: "197 readings",
        fields: ["timestamp_utc", "conductivity_us_cm"],
      },
    ],
  },
  {
    id: "metrics",
    title: "Find and explain",
    kind: "Computed",
    nodes: [
      {
        id: "wur",
        title: "Water use ratio",
        subtitle: "Production-adjusted use",
        state: "ready" as const,
        count: "192 plant-months",
        fields: ["ratio", "target", "delta"],
      },
      {
        id: "conductivity",
        title: "Conductivity events",
        subtitle: "Warning, limit and missing evidence",
        state: "partial" as const,
        count: "5 proposals",
        fields: ["warning", "limit", "event_minutes"],
      },
    ],
  },
  {
    id: "ai",
    title: "Propose",
    kind: "AI",
    nodes: [
      {
        id: "proposal",
        title: "AI proposal",
        subtitle: "Suggested class and next step",
        state: "ready" as const,
        count: "5 rows",
        fields: ["class", "confidence", "severity"],
      },
    ],
  },
  {
    id: "review",
    title: "Decide",
    kind: "Human",
    nodes: [
      {
        id: "reviews",
        title: "Human review ledger",
        subtitle: "Accept, watch, follow or close",
        state: "partial" as const,
        count: "2 waiting",
        fields: ["outcome", "rationale", "next_review"],
      },
    ],
  },
];

const selectStage = fn();
const inspectNode = fn();

const meta = {
  title: "Shared Core/Patterns/Process and lineage stage flows",
  parameters: {
    layout: "padded",
    a11y: { test: "error" },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ProcessStages: Story = {
  render: () => (
    <ProcessStageFlow
      title="Plant process stages and coverage"
      description="The same lineage shape supports water use, treatment quality and human review."
      stages={stages}
      selectedId="treatment"
      onSelect={selectStage}
    />
  ),
  play: async ({ canvas }) => {
    selectStage.mockClear();
    // Every stage's action is named for its stage, not a repeated "Open stage".
    await expect(canvas.getAllByRole("button", { name: /^Open stage \S/ })).toHaveLength(
      stages.length,
    );
    await expect(
      canvas.getByRole("button", { name: "Open stage RO treatment" }),
    ).toHaveAttribute("aria-current", "true");
    await expect(canvas.getByRole("list", { name: "Production evidence" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Open stage Production" }));
    await expect(selectStage).toHaveBeenCalledOnce();
    await expect(selectStage).toHaveBeenCalledWith(
      expect.objectContaining({ id: "production" }),
    );
  },
};

export const DataLineage: Story = {
  render: () => (
    <DataLineageFlow
      title="How the files become findings"
      description="Raw inputs, computed measures, AI proposals and human decisions stay as separate tables."
      columns={lineage}
      onInspect={inspectNode}
    />
  ),
  play: async ({ canvas }) => {
    inspectNode.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Inspect Water use ratio" }));
    await expect(inspectNode).toHaveBeenCalledOnce();
    await expect(inspectNode).toHaveBeenCalledWith(
      expect.objectContaining({ id: "wur", title: "Water use ratio" }),
    );
  },
};

export const ProcessStagesLoading: Story = {
  name: "Process stages · Loading",
  render: () => (
    <ProcessStageFlow
      title="Plant process stages and coverage"
      stages={[]}
      dataState="loading"
      dataStateDetails={{ loadingLabel: "Loading process stages" }}
    />
  ),
};

export const ProcessStagesError: Story = {
  name: "Process stages · Error",
  render: () => (
    <ProcessStageFlow
      title="Plant process stages and coverage"
      stages={[]}
      dataState="error"
      dataStateDetails={{
        errorTitle: "Process stages could not be loaded",
        errorDescription: "The plant model is unavailable. Try again, or open the source tables.",
        onRetry: fn(),
      }}
    />
  ),
};

export const ProcessStagesEmpty: Story = {
  name: "Process stages · Empty",
  render: () => (
    <ProcessStageFlow
      title="Plant process stages and coverage"
      stages={[]}
      dataState="empty"
      dataStateDetails={{
        emptyTitle: "No process stages mapped",
        emptyDescription: "Map the plant's inlet, treatment and discharge stages to see coverage.",
      }}
    />
  ),
};

export const DataLineageLoading: Story = {
  name: "Data lineage · Loading",
  render: () => (
    <DataLineageFlow
      title="How the files become findings"
      columns={[]}
      dataState="loading"
      dataStateDetails={{ loadingLabel: "Loading data lineage" }}
    />
  ),
};

export const DataLineageError: Story = {
  name: "Data lineage · Error",
  render: () => (
    <DataLineageFlow
      title="How the files become findings"
      columns={[]}
      dataState="error"
      dataStateDetails={{
        errorTitle: "Data lineage could not be loaded",
        errorDescription: "The table catalog did not respond. Try again before tracing a finding.",
        onRetry: fn(),
      }}
    />
  ),
};

export const DataLineageEmpty: Story = {
  name: "Data lineage · Empty",
  render: () => (
    <DataLineageFlow
      title="How the files become findings"
      columns={[]}
      dataState="empty"
      dataStateDetails={{
        emptyTitle: "No source files connected",
        emptyDescription: "Upload or connect the plant source tables to build the lineage.",
      }}
    />
  ),
};
