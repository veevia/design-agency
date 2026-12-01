import { Badge, Button } from "@fluentui/react-components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import type {
  DataStateDetails,
  DataViewStatus,
} from "../feedback/DataStateView";
import { ResponsiveTable } from "./ResponsiveTable";

const rows = [
  {
    id: "FR-UPF-038",
    title: "UPF narrative and labeling",
    market: "France",
    status: "Review",
    exposure: "€18M",
  },
  {
    id: "SUP-COA-014",
    title: "Certificate mismatch",
    market: "Global",
    status: "Active",
    exposure: "€8M",
  },
  {
    id: "WV-PLANT-007",
    title: "Water quality exception",
    market: "Midwest",
    status: "Clear",
    exposure: "€2M",
  },
];

function ResponsiveTableGallery({
  dataState,
  dataStateDetails,
}: {
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
}) {
  return (
    <ResponsiveTable
      dataState={dataState}
      dataStateDetails={dataStateDetails}
      label="Operational cases"
      rows={rows}
      getRowId={(row) => row.id}
      columns={[
        { id: "id", header: "Case", cell: (row) => <code>{row.id}</code> },
        { id: "title", header: "Title", cell: (row) => row.title },
        { id: "market", header: "Market", cell: (row) => row.market },
        {
          id: "status",
          header: "Status",
          cell: (row) => (
            <Badge
              appearance="tint"
              color={
                row.status === "Review"
                  ? "warning"
                  : row.status === "Clear"
                    ? "success"
                    : "subtle"
              }
            >
              {row.status}
            </Badge>
          ),
        },
        {
          id: "exposure",
          header: "Exposure",
          cell: (row) => row.exposure,
          numeric: true,
        },
      ]}
    />
  );
}

const meta = {
  title: "Shared Core/Components/Tables and lists/Responsive sortable table",
  component: ResponsiveTableGallery,
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof ResponsiveTableGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OperationalCases: Story = {};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Loading operational cases" },
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "Operational cases could not be loaded",
      errorDescription: "The case service did not respond. Try again in a moment.",
      onRetry: fn(),
    },
  },
};

export const Empty: Story = {
  args: {
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No open cases",
      emptyDescription: "New cases appear here when a signal needs a decision.",
    },
  },
};

const sortableColumns = [
  { id: "title", header: "Case", cell: (row: (typeof rows)[number]) => row.title, sortValue: (row: (typeof rows)[number]) => row.title },
  { id: "market", header: "Market", cell: (row: (typeof rows)[number]) => row.market, sortValue: (row: (typeof rows)[number]) => row.market },
  { id: "status", header: "Status", cell: (row: (typeof rows)[number]) => row.status },
  {
    id: "exposure",
    header: "Exposure",
    cell: (row: (typeof rows)[number]) => row.exposure,
    numeric: true,
    sortValue: (row: (typeof rows)[number]) => Number(row.exposure.replace(/[^0-9.]/g, "")),
  },
];

const onOpenCase = fn();

const selectableColumns = [
  ...sortableColumns,
  {
    id: "open",
    header: "Details",
    cell: (row: (typeof rows)[number]) => (
      <Button size="small" aria-label={`Open ${row.title}`} onClick={() => onOpenCase(row.id)}>
        Open
      </Button>
    ),
    hideInCards: true,
  },
];

function SelectableTable({ layout }: { layout?: "table" | "cards" | "auto" }) {
  const [selected, setSelected] = useState<string>();
  return (
    <ResponsiveTable
      label="Operational cases"
      rows={rows}
      getRowId={(row) => row.id}
      columns={selectableColumns}
      layout={layout}
      selectedRowId={selected}
      onRowSelect={(row) => setSelected(row.id)}
    />
  );
}

export const SortAndSelect: Story = {
  render: () => <SelectableTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const exposure = canvas.getByRole("columnheader", { name: /Exposure/ });
    await userEvent.click(within(exposure).getByRole("button"));
    await expect(exposure).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(within(exposure).getByRole("button"));
    await expect(exposure).toHaveAttribute("aria-sort", "descending");

    // Pointer: a click anywhere in the row selects it.
    const dataRows = canvas.getAllByRole("row").slice(1);
    await userEvent.click(within(dataRows[1]).getAllByRole("cell")[2]);
    const secondRadio = within(dataRows[1]).getByRole("radio");
    await expect(secondRadio).toBeChecked();
    await expect(secondRadio).toHaveAccessibleName(/^Select /);

    // Keyboard: the radios form one group, so arrows move the selection.
    secondRadio.focus();
    await userEvent.keyboard("{ArrowDown}");
    const thirdRadio = within(dataRows[2]).getByRole("radio");
    await expect(thirdRadio).toBeChecked();
    await expect(thirdRadio).toHaveFocus();
    await expect(secondRadio).not.toBeChecked();

    // A control inside the row runs its own action without selecting the row.
    const open = within(dataRows[0]).getByRole("button", { name: /^Open / });
    await userEvent.click(open);
    await expect(onOpenCase).toHaveBeenCalledTimes(1);
    await expect(within(dataRows[0]).getByRole("radio")).not.toBeChecked();
    open.focus();
    await userEvent.keyboard(" ");
    await expect(onOpenCase).toHaveBeenCalledTimes(2);
    await expect(thirdRadio).toBeChecked();
  },
};

export const CardLayout: Story = {
  render: () => <SelectableTable layout="cards" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(rows.length);
    await expect(canvas.getAllByText("Exposure").length).toBe(rows.length);
    const card = canvas.getAllByRole("listitem")[2];
    await userEvent.click(within(card).getByText("Exposure"));
    const radio = within(card).getByRole("radio", { name: rows[2].title });
    await expect(radio).toBeChecked();
    await expect(radio.closest("h3")).not.toBeNull();
  },
};

export const AutoLayout: Story = {
  name: "Auto layout (cards below 600 px)",
  render: () => <SelectableTable layout="auto" />,
};
