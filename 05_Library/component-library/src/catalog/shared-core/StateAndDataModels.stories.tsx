import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { statusVocabularies } from "../../components/status/statusVocabulary";
import { StateAndDataModels } from "./StateAndDataModels";

const meta = {
  title: "Shared Core/Core contracts/State and data models",
  component: StateAndDataModels,
  parameters: {
    // Generated from statusVocabulary.ts: pixels change whenever a vocabulary does.
    visual: false,
    layout: "padded",
  },
} satisfies Meta<typeof StateAndDataModels>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Models: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "State and data models" })).toBeVisible();
    for (const vocabulary of statusVocabularies) {
      const table = canvas.getByRole("table", { name: `${vocabulary.title} values` });
      await expect(within(table).getAllByRole("row")).toHaveLength(Object.keys(vocabulary.values).length + 1);
    }
    const evidence = canvas.getByRole("table", { name: "Evidence reading values" });
    await expect(evidence).toHaveTextContent("Needs review");
    await expect(evidence).toHaveTextContent("▲");
  },
};

export const PreviewStates: Story = {
  name: "Preview the four states",
  play: async ({ canvas }) => {
    const preview = canvas.getByRole("radiogroup", { name: "Preview state" });
    await userEvent.click(within(preview).getByRole("radio", { name: "Empty" }));
    await expect(canvas.getByText("No sources connected")).toBeVisible();

    await userEvent.click(within(preview).getByRole("radio", { name: "Error" }));
    await expect(canvas.getByText("Sources could not be loaded")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(canvas.getByText("Connected sources")).toBeVisible();
    await expect(within(preview).getByRole("radio", { name: "Ready" })).toBeChecked();
  },
};
