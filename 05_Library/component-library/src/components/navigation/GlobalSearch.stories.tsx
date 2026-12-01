import {
  Building20Regular,
  BuildingFactory20Regular,
  Tag20Regular,
} from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMemo, useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { GlobalSearch, type GlobalSearchGroup } from "./GlobalSearch";

const catalog: GlobalSearchGroup[] = [
  {
    id: "topics",
    label: "Topics",
    results: [
      { id: "water", title: "Water stress", meta: "Topic · 9 sites watched", icon: <Tag20Regular /> },
      { id: "labor", title: "Labor practices", meta: "Topic · 14 suppliers", icon: <Tag20Regular /> },
      { id: "packaging", title: "Packaging rules", meta: "Topic · 6 markets", icon: <Tag20Regular /> },
    ],
  },
  {
    id: "suppliers",
    label: "Suppliers",
    results: [
      {
        id: "northgate",
        title: "Northgate Packaging",
        meta: "Supplier · Rotterdam · 3 open findings",
        icon: <Building20Regular />,
      },
      {
        id: "summit",
        title: "Summit Metals",
        meta: "Supplier · Monterrey · No open findings",
        icon: <Building20Regular />,
      },
    ],
  },
  {
    id: "sites",
    label: "Sites",
    results: [
      {
        id: "north-ridge",
        title: "North Ridge bottling plant",
        meta: "Site · North America",
        icon: <BuildingFactory20Regular />,
      },
      {
        id: "harbor",
        title: "Harbor distribution center",
        meta: "Site · Asia Pacific",
        icon: <BuildingFactory20Regular />,
      },
    ],
  },
];

function filterCatalog(query: string): GlobalSearchGroup[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return catalog;
  return catalog.map((group) => ({
    ...group,
    results: group.results.filter((result) =>
      `${result.title} ${String(result.meta ?? "")}`.toLowerCase().includes(needle),
    ),
  }));
}

const onSelect = fn();

function GlobalSearchDemo({
  initialQuery = "",
  loading = false,
  shortcut,
}: {
  initialQuery?: string;
  loading?: boolean;
  shortcut?: "mod+k";
}) {
  const [query, setQuery] = useState(initialQuery);
  const [opened, setOpened] = useState<string>();
  const groups = useMemo(() => (loading ? [] : filterCatalog(query)), [loading, query]);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <GlobalSearch
        groups={groups}
        query={query}
        onQueryChange={setQuery}
        onSelect={(result, group) => {
          setOpened(`${group.label}: ${result.title}`);
          onSelect(result, group);
        }}
        placeholder="Search topics, suppliers and sites"
        ariaLabel="Search topics, suppliers and sites"
        shortcut={shortcut}
        loading={loading}
        emptyHint="Check the spelling, or search by region or supplier name."
      />
      <p role="status" style={{ margin: 0 }}>
        {opened ? `Opened ${opened}` : "Nothing opened yet."}
      </p>
    </div>
  );
}

const meta = {
  title: "Shared Core/Components/Navigation/Global search (Cmd+K)",
  component: GlobalSearchDemo,
  args: {
    shortcut: "mod+k",
  },
  parameters: {
    a11y: {
      test: "error",
      context: {
        exclude: [["[data-tabster-dummy]"]],
      },
    },
  },
} satisfies Meta<typeof GlobalSearchDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const GroupedResults: Story = {
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("combobox", { name: "Search topics, suppliers and sites" });
    await userEvent.click(input);
    await userEvent.type(input, "north");
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole("group", { name: "Suppliers" })).toBeVisible();
    await expect(body.getByRole("option", { name: /North Ridge bottling plant/ })).toBeVisible();
    await expect(body.queryByRole("group", { name: "Topics" })).toBeNull();
    await userEvent.clear(input);
    await userEvent.type(input, "harbor");
    await expect(
      await body.findByRole("option", { name: /Harbor distribution center/ }),
    ).toBeVisible();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "harbor" }),
      expect.objectContaining({ id: "sites" }),
    );
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Opened Sites: Harbor distribution center",
    );
  },
};

export const KeyboardShortcut: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Search topics, suppliers and sites" });
    await expect(input).not.toHaveFocus();
    await expect(input).toHaveAttribute("aria-keyshortcuts");
    await userEvent.keyboard("{Control>}k{/Control}");
    await expect(input).toHaveFocus();
    await userEvent.keyboard("{Escape}");
  },
};

export const NoResults: Story = {
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("combobox", { name: "Search topics, suppliers and sites" });
    await userEvent.click(input);
    await userEvent.type(input, "glacier");
    const body = within(canvasElement.ownerDocument.body);
    const empty = await body.findByRole("option", { name: /No results for “glacier”/ });
    await expect(empty).toHaveAttribute("aria-disabled", "true");
    await expect(body.getByText(/search by region or supplier name/)).toBeVisible();
    // Left open so the visual reference records the empty listbox.
  },
};

export const Loading: Story = {
  args: {
    initialQuery: "harbor",
    loading: true,
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Search topics, suppliers and sites" }));
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole("option", { name: /Searching/ })).toBeVisible();
    // Left open so the visual reference records the loading listbox.
  },
};
