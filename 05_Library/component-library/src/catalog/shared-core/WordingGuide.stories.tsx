import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { WordingGuide } from "./WordingGuide";

const meta = {
  title: "Shared Core/Core contracts/Wording",
  component: WordingGuide,
  parameters: {
    // Rendered from wording-vocabulary.json: pixels change whenever the vocabulary does.
    visual: false,
    layout: "padded",
    a11y: { test: "error" },
  },
} satisfies Meta<typeof WordingGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Guide: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "Wording" })).toBeVisible();
    for (const area of ["Voice", "Case and punctuation", "Actions", "States", "Status", "AI"]) {
      await expect(canvas.getByRole("heading", { level: 2, name: area })).toBeVisible();
    }

    // Searching the word you were about to write shows its replacement.
    await userEvent.type(canvas.getByRole("textbox", { name: "Search terms" }), "retry");
    const actions = canvas.getByRole("table", { name: "Actions terms" });
    const rows = within(actions).getAllByRole("row").slice(1);
    await expect(rows).toHaveLength(1);
    await expect(rows[0]).toHaveTextContent("Try again");
    await expect(rows[0]).toHaveTextContent("Settled");
    await expect(canvas.queryByRole("table", { name: "Status terms" })).toBeNull();
  },
};

export const PendingDecisions: Story = {
  name: "Terms waiting for a decision",
  play: async ({ canvas }) => {
    const section = canvas.getByRole("region", { name: "Waiting for a decision" });
    await expect(section).toHaveTextContent("Download or Export");
    await expect(section).toHaveTextContent("Owner: OS steward");
    await expect(section).toHaveTextContent("Expires Feb 23, 2027");
  },
};

export const NoMatchingTerm: Story = {
  name: "No matching term",
  args: { initialQuery: "frobnicate" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No term matches "frobnicate"')).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};
