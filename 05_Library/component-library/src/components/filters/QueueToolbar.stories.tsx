import {
  Button,
  Select,
  tokens,
} from "@fluentui/react-components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { FilterChipGroup } from "./FilterChipGroup";
import { CountTabs } from "../navigation/CountTabs";
import { QueueToolbar } from "./QueueToolbar";

function QueueToolbarExample() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  return (
    <div style={{ display: "grid", gap: tokens.spacingVerticalL }}>
      <QueueToolbar
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search supplier, material or packet"
        fields={
          <>
            <Select aria-label="Supplier" defaultValue="">
              <option value="">All suppliers</option>
              <option>Cutrale</option>
              <option>Citrosuco</option>
            </Select>
            <Select aria-label="Material" defaultValue="">
              <option value="">All materials</option>
              <option>Orange pulp</option>
              <option>Juice concentrate</option>
            </Select>
          </>
        }
        filters={
          <FilterChipGroup
            options={[
              { value: "all", label: "All" },
              { value: "review", label: "Needs review" },
              { value: "hold", label: "On hold" },
              { value: "complete", label: "Complete" },
            ]}
            value={status}
            onChange={setStatus}
            ariaLabel="Packet status"
          />
        }
        resultLabel={query ? `Showing matches for “${query}”` : "52 packets"}
        canClear={Boolean(query) || status !== "all"}
        onClear={() => {
          setQuery("");
          setStatus("all");
        }}
        actions={<Button appearance="primary">Upload CoA</Button>}
      />
    </div>
  );
}

const meta = {
  title: "Shared Core/Components/Buttons and actions/Queue search and filter bar",
  component: QueueToolbarExample,
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof QueueToolbarExample>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SearchAndClear: Story = {
  play: async ({ canvas }) => {
    const search = canvas.getByRole("textbox", { name: "Search queue" });
    await userEvent.type(search, "RRP-26375401");
    await expect(canvas.getByText("Showing matches for “RRP-26375401”")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Clear" }));
    await expect(search).toHaveValue("");
  },
};

function TabbedQueue() {
  const [tab, setTab] = useState("open");
  const [query, setQuery] = useState("");
  return (
    <QueueToolbar
      tabs={
        <CountTabs
          ariaLabel="Case state"
          itemNoun="case"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "open", label: "Open", count: 9 },
            { id: "waiting", label: "Waiting on supplier", count: 3 },
            { id: "closed", label: "Closed", count: 42 },
          ]}
        />
      }
      query={query}
      onQueryChange={setQuery}
      searchLabel="Search cases"
      searchPlaceholder="Search by case, supplier or site"
      resultLabel={`${tab === "open" ? 9 : tab === "waiting" ? 3 : 42} cases`}
    />
  );
}

export const WithStateTabs: Story = {
  render: () => <TabbedQueue />,
  parameters: {
    a11y: { test: "error", context: { exclude: [["[data-tabster-dummy]"]] } },
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("tab", { name: /Waiting on supplier/ }));
    await expect(canvas.getByText("3 cases")).toBeVisible();
    await expect(canvas.getByRole("search", { name: "Search cases" })).toBeVisible();
  },
};
