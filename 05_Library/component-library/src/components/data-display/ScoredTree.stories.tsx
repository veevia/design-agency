import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { ScoredTree, type ScoredTreeItem } from "./ScoredTree";

const periods = ["2022", "2023", "2024", "2025"];

const scores = (...values: Array<number | null>) =>
  values.map((value, index) => ({ period: periods[index] ?? "", value }));

const items: ScoredTreeItem[] = [
  {
    id: "supply",
    label: "Supply continuity",
    scores: scores(3.2, 3.2, 3.5, 3.8),
    children: [
      {
        id: "concentration",
        label: "Supplier concentration",
        scores: scores(3.0, 3.2, 3.6, 4.1),
        children: [
          {
            id: "single-source",
            label: "Single-source components",
            note: "Share of spend with one qualified supplier",
            scores: scores(3.1, 3.4, 3.9, 4.6),
          },
          {
            id: "financial-health",
            label: "Supplier financial health",
            scores: scores(2.8, 2.9, null, 3.0),
          },
        ],
      },
      {
        id: "logistics",
        label: "Logistics disruption",
        scores: scores(3.6, 3.2, 3.0, 2.7),
      },
    ],
  },
  {
    id: "environment",
    label: "Environmental exposure",
    scores: scores(1.9, 2.0, 2.4, 3.0),
    children: [
      {
        id: "water",
        label: "Water stress",
        scores: scores(2.1, 2.2, 2.6, 3.3),
        children: [
          {
            id: "basin",
            label: "Basin depletion",
            scores: scores(2.1, 2.4, 3.0, 4.2),
          },
          {
            id: "drought",
            label: "Drought frequency",
            scores: scores(null, 1.8, 2.0, 2.0),
          },
        ],
      },
      {
        id: "heat",
        label: "Extreme heat days",
        scores: scores(1.5, 1.7, 1.9, 2.1),
      },
    ],
  },
  {
    id: "regulatory",
    label: "Regulatory change",
    note: "Packaging and labeling rules in active markets",
    scores: scores(2.0, 2.2, 2.6, 2.4),
  },
];

const meta = {
  title: "Shared Core/Components/Data visualization/Scored hierarchy tree",
  component: ScoredTree,
  args: {
    title: "Risk scores by category",
    description: "Annual assessment on a 1–5 scale. Higher is riskier.",
    items,
    periods,
    defaultOpenIds: ["supply", "concentration"],
    ariaLabel: "Risk scores by category",
    labelHeader: "Risk category",
    alertChange: 1,
  },
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof ScoredTree>;

export default meta;
type Story = StoryObj<typeof meta>;

export const RiskHierarchy: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("tree", { name: "Risk scores by category" })).toBeVisible();
    const singleSource = canvas.getByRole("treeitem", { name: /^Single-source components/ });
    await expect(singleSource).toHaveTextContent("Up 0.7 since 2024, worse");
    await expect(
      canvas.getByRole("treeitem", { name: /^Supplier financial health/ }),
    ).toHaveTextContent(/2024: not assessed.*Change not available/);
    await expect(
      canvas.getByRole("treeitem", { name: /^Logistics disruption/ }),
    ).toHaveTextContent("Down 0.3 since 2024, better");

    await expect(canvas.queryByRole("treeitem", { name: /^Water stress/ })).toBeNull();
    const environment = canvas.getByRole("treeitem", { name: /^Environmental exposure/ });
    await expect(environment).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(canvas.getByText("Environmental exposure"));
    await expect(environment).toHaveAttribute("aria-expanded", "true");

    const water = await canvas.findByRole("treeitem", { name: /^Water stress/ });
    water.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(water).toHaveAttribute("aria-expanded", "true"));
    await expect(
      await canvas.findByRole("treeitem", { name: /^Basin depletion/ }),
    ).toHaveTextContent("Up 1.2 since 2024, worse");
    await expect(
      canvas.getByRole("treeitem", { name: /^Drought frequency/ }),
    ).toHaveTextContent("No change since 2024");
  },
};

export const HigherIsBetter: Story = {
  args: {
    title: "Supplier maturity by practice",
    description: "Self-assessed maturity on a 1–5 scale. Higher is better.",
    ariaLabel: "Supplier maturity by practice",
    labelHeader: "Practice",
    higherIsWorse: false,
    alertChange: undefined,
    periods: ["2024", "2025"],
    defaultOpenIds: ["traceability"],
    items: [
      {
        id: "traceability",
        label: "Traceability",
        scores: [
          { period: "2024", value: 2.4 },
          { period: "2025", value: 3.1 },
        ],
        children: [
          {
            id: "lot-tracking",
            label: "Lot-level tracking",
            scores: [
              { period: "2024", value: 2.0 },
              { period: "2025", value: 2.9 },
            ],
          },
          {
            id: "origin",
            label: "Origin declarations",
            scores: [
              { period: "2024", value: 3.2 },
              { period: "2025", value: 2.8 },
            ],
          },
        ],
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("treeitem", { name: /^Lot-level tracking/ }),
    ).toHaveTextContent("Up 0.9 since 2024, better");
    await expect(
      canvas.getByRole("treeitem", { name: /^Origin declarations/ }),
    ).toHaveTextContent("Down 0.4 since 2024, worse");
  },
};

export const CustomScoreFormat: Story = {
  name: "Custom score format",
  args: {
    title: "Water use by site",
    description: "Litres per litre of product. Lower is better.",
    ariaLabel: "Water use by site",
    labelHeader: "Site",
    periods: ["2024", "2025"],
    formatScore: (value: number) => `${value.toFixed(1)} L/L`,
    alertChange: undefined,
    items: [
      {
        id: "steady",
        label: "Steady site",
        scores: [
          { period: "2024", value: 1.82 },
          { period: "2025", value: 1.84 },
        ],
      },
      {
        id: "improving",
        label: "Improving site",
        scores: [
          { period: "2024", value: 2.1 },
          { period: "2025", value: 1.7 },
        ],
      },
    ],
  },
  play: async ({ canvas }) => {
    // 1.82 → 1.84 shows as "0.0 L/L", so it reads as unchanged, not as a rise.
    await expect(canvas.getByRole("treeitem", { name: /^Steady site/ })).toHaveTextContent(
      "No change since 2024",
    );
    await expect(
      canvas.getByRole("treeitem", { name: /^Improving site/ }),
    ).toHaveTextContent("Down 0.4 L/L since 2024, better");
  },
};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Loading risk scores" },
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "Risk scores could not be loaded",
      errorDescription: "The assessment service did not respond. Try again in a moment.",
      onRetry: fn(),
    },
  },
};

export const Empty: Story = {
  args: {
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No assessments for these years",
      emptyDescription: "Choose a wider year range, or record this year's assessment to start the history.",
    },
  },
};
