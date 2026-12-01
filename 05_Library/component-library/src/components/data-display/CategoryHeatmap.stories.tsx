import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import {
  CategoryHeatmap,
  type CategoryHeatmapCell,
  type CategoryHeatmapColumn,
  type CategoryHeatmapRow,
  type CategoryHeatmapSelection,
} from "./CategoryHeatmap";

const columns: CategoryHeatmapColumn[] = [
  { id: "na", label: "North America" },
  { id: "latam", label: "Latin America" },
  { id: "emea", label: "Europe & Africa" },
  { id: "apac", label: "Asia Pacific" },
];

const rows: CategoryHeatmapRow[] = [
  { id: "labor", label: "Labor practices", meta: "14 suppliers" },
  { id: "water", label: "Water stress", meta: "9 sites" },
  { id: "packaging", label: "Packaging rules", meta: "6 markets" },
  { id: "logistics", label: "Port and freight delays", meta: "22 lanes" },
];

const cells: Record<string, Record<string, CategoryHeatmapCell>> = {
  labor: {
    na: { level: "low", count: 2 },
    latam: { level: "high", count: 7 },
    emea: { level: "moderate", count: 4 },
    apac: { level: "critical", count: 11 },
  },
  water: {
    na: { level: "moderate", count: 3 },
    latam: { level: "low", count: 1 },
    emea: { level: "none" },
    apac: { level: "high", count: 5 },
  },
  packaging: {
    na: { level: "none" },
    latam: { level: "none" },
    emea: { level: "high", count: 6 },
    apac: { level: "low", count: 1 },
  },
  logistics: {
    na: { level: "moderate", count: 4 },
    latam: { level: "moderate", count: 3 },
    emea: { level: "low", count: 2 },
  },
};

const onSelect = fn();

function SelectableHeatmap(args: Parameters<typeof CategoryHeatmap>[0]) {
  const [selected, setSelected] = useState<CategoryHeatmapSelection | undefined>();
  const row = rows.find((candidate) => candidate.id === selected?.rowId);
  const column = columns.find((candidate) => candidate.id === selected?.columnId);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <CategoryHeatmap
        {...args}
        selected={selected}
        onSelect={(rowId, columnId) => {
          setSelected({ rowId, columnId });
          args.onSelect?.(rowId, columnId);
        }}
      />
      <p role="status" style={{ margin: 0 }}>
        {row && column ? `Showing ${row.label} findings in ${column.label}` : "Select a cell to list its findings."}
      </p>
    </div>
  );
}

const meta = {
  title: "Shared Core/Components/Data visualization/Two-axis category heatmap",
  component: CategoryHeatmap,
  args: {
    title: "Risk by topic and region",
    description: "Open findings from the last 90 days. Select a cell to list them.",
    rowHeader: "Topic",
    columns,
    rows,
    cells,
    ariaLabel: "Risk by topic and region",
  },
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof CategoryHeatmap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TopicByRegion: Story = {
  args: { onSelect },
  render: (args) => <SelectableHeatmap {...args} />,
  play: async ({ canvas }) => {
    const cell = canvas.getByRole("button", {
      name: "Labor practices, Asia Pacific: Critical severity, 11 items",
    });
    await expect(cell).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(cell);
    await expect(onSelect).toHaveBeenCalledWith("labor", "apac");
    await expect(cell).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Showing Labor practices findings in Asia Pacific",
    );
    await expect(
      canvas.getByRole("button", { name: "Port and freight delays, Asia Pacific: No findings" }),
    ).toBeVisible();
    await expect(canvas.getByRole("columnheader", { name: "Europe & Africa" })).toBeVisible();
    await expect(canvas.getByRole("rowheader", { name: /Water stress/ })).toBeVisible();
  },
};

export const ReadOnly: Story = {
  args: {
    legend: false,
    description: "Read-only summary for a report. Cells are not interactive.",
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryAllByRole("button")).toHaveLength(0);
    await expect(canvas.getByRole("table", { name: "Risk by topic and region" })).toBeVisible();
    await expect(canvas.queryByRole("list", { name: /legend/ })).toBeNull();
  },
};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Loading the risk heatmap" },
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "The risk heatmap could not be loaded",
      errorDescription: "The findings service did not respond. Try again, or check the source status.",
      onRetry: fn(),
    },
  },
};

export const Empty: Story = {
  args: {
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No findings in this period",
      emptyDescription: "Widen the date range or add a region to compare where findings cluster.",
    },
  },
};
