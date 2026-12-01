import { Button, Caption1 } from "@fluentui/react-components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type {
  DataStateDetails,
  DataViewStatus,
} from "../../components/feedback/DataStateView";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  TableExplorerDialog,
  type TableExplorerTable,
} from "./TableExplorerDialog";

type FacilityRow = {
  id: string;
  name: string;
  timezone: string;
  expectedRatio: number;
  warning: number;
  limit: number;
  outsideMonths: number;
  waiting: number;
};

const facilities: FacilityRow[] = [
  { id: "PLT-01", name: "Grand Rapids", timezone: "UTC-05:00", expectedRatio: 1.5, warning: 600, limit: 700, outsideMonths: 1, waiting: 1 },
  { id: "PLT-02", name: "Niles", timezone: "UTC-06:00", expectedRatio: 1.52, warning: 600, limit: 700, outsideMonths: 0, waiting: 0 },
  { id: "PLT-03", name: "Alsip", timezone: "UTC-06:00", expectedRatio: 1.58, warning: 600, limit: 700, outsideMonths: 0, waiting: 0 },
  { id: "PLT-04", name: "Milwaukee", timezone: "UTC-06:00", expectedRatio: 1.55, warning: 600, limit: 700, outsideMonths: 1, waiting: 0 },
  { id: "PLT-06", name: "North Valley", timezone: "UTC-08:00", expectedRatio: 1.66, warning: 600, limit: 700, outsideMonths: 0, waiting: 1 },
];

const tables: Array<TableExplorerTable<FacilityRow>> = [
  {
    id: "facilities",
    label: "facilities.csv",
    countLabel: "5",
    group: "Raw plant inputs",
    lineage: "input",
    description: "Each plant baseline, clock and conductivity limit as supplied by the plant operator.",
    rows: facilities,
    getRowId: (row) => row.id,
    rowLabel: (row) => row.name,
    searchText: (row) =>
      `${row.id} ${row.name} ${row.timezone} ${row.expectedRatio} ${row.warning} ${row.limit}`,
    presets: [
      {
        id: "outside",
        label: "Months outside normal",
        predicate: (row) => row.outsideMonths > 0,
      },
      {
        id: "waiting",
        label: "Waiting findings",
        predicate: (row) => row.waiting > 0,
      },
    ],
    columns: [
      {
        id: "id",
        header: "facility_id",
        cell: (row) => <code>{row.id}</code>,
        sortValue: (row) => row.id,
      },
      {
        id: "name",
        header: "facility_name",
        cell: (row) => row.name,
        sortValue: (row) => row.name,
      },
      { id: "timezone", header: "timezone", cell: (row) => row.timezone },
      {
        id: "ratio",
        header: "expected_water_ratio",
        cell: (row) => row.expectedRatio.toFixed(2),
        sortValue: (row) => row.expectedRatio,
        numeric: true,
      },
      {
        id: "warning",
        header: "conductivity_warning_us_cm",
        cell: (row) => row.warning,
        sortValue: (row) => row.warning,
        numeric: true,
      },
      {
        id: "limit",
        header: "conductivity_limit_us_cm",
        cell: (row) => row.limit,
        sortValue: (row) => row.limit,
        numeric: true,
      },
    ],
    inspector: (row) => (
      <div>
        <strong>{row.name} · {row.id}</strong>
        <p>
          {row.timezone} · {row.expectedRatio.toFixed(2)} expected water ratio
        </p>
        <Caption1>
          {row.outsideMonths} months outside normal · {row.waiting} waiting findings
        </Caption1>
      </div>
    ),
  },
  {
    id: "wur",
    label: "WUR calculations",
    countLabel: "192",
    group: "Computed and AI outputs",
    lineage: "ai",
    description: "Normalized plant-month calculations from the source tables.",
    rows: facilities,
    getRowId: (row) => `${row.id}-wur`,
    searchText: (row) => `${row.id} ${row.name}`,
    disabled: false,
    columns: [
      { id: "id", header: "facility_id", cell: (row) => <code>{row.id}</code> },
      { id: "name", header: "facility_name", cell: (row) => row.name },
      { id: "ratio", header: "current_ratio", cell: (row) => (row.expectedRatio + row.outsideMonths * 0.15).toFixed(2) },
      { id: "outside", header: "outside_months", cell: (row) => row.outsideMonths },
    ],
    inspector: (row) => <p>{row.name} WUR metrics</p>,
  },
];

function TableExplorerDemo({
  dataState,
  dataStateDetails,
}: {
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button appearance="primary" onClick={() => setOpen(true)}>
        Open table explorer
      </Button>
      <TableExplorerDialog
        open={open}
        subtitle="Synthetic demo data · every source table remains separate."
        tables={tables}
        onOpenChange={setOpen}
        onExport={fn()}
        dataState={dataState}
        dataStateDetails={dataStateDetails}
      />
    </>
  );
}

const meta = {
  title: "Shared Core/Patterns/Table explorer modal",
  component: TableExplorerDemo,
  parameters: {
    a11y: {
      test: "error",
      context: {
        exclude: [["[data-tabster-dummy]"]],
      },
    },
  },
} satisfies Meta<typeof TableExplorerDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ExploreAndInspect: Story = {
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open table explorer" }));
    const body = within(canvasElement.ownerDocument.body);
    const search = await body.findByRole("textbox", { name: /Search facilities/ });
    await userEvent.type(search, "North Valley");
    const row = await body.findByRole("row", { name: /North Valley/ });
    await userEvent.click(row);
    await expect(body.getByText("North Valley · PLT-06")).toBeVisible();
    await expect(body.getByRole("radio", { name: "Select North Valley" })).toBeChecked();
  },
};

export const KeyboardSelection: Story = {
  name: "Keyboard row selection",
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open table explorer" }));
    const body = within(canvasElement.ownerDocument.body);
    const table = await body.findByRole("table");
    const radios = within(table).getAllByRole("radio");
    radios[0].focus();
    await userEvent.keyboard(" ");
    await expect(radios[0]).toBeChecked();
    await userEvent.keyboard("{ArrowDown}");
    await expect(radios[1]).toBeChecked();
    await expect(radios[1]).toHaveFocus();
    await expect(radios[0]).not.toBeChecked();
    await expect(body.getByRole("region", { name: "Selected row details" })).not.toHaveTextContent(
      "Choose a row",
    );
  },
};

const openExplorer: Story["play"] = async ({ canvas, canvasElement }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Open table explorer" }));
  await within(canvasElement.ownerDocument.body).findByRole("dialog");
};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Loading source tables" },
  },
  play: openExplorer,
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "Source tables could not be loaded",
      errorDescription: "The data store did not respond. Try again; filters are kept.",
      onRetry: fn(),
    },
  },
  play: openExplorer,
};

export const Empty: Story = {
  args: {
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No tables in this workspace",
      emptyDescription: "Upload plant source files to explore them here.",
    },
  },
  play: openExplorer,
};
