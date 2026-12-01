import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { RepositoryInventory } from "./RepositoryInventory";

const meta = {
  title: "Workspace/Overview/Repository UI inventory",
  component: RepositoryInventory,
  parameters: {
    // Generated from repository data: pixels change whenever the repository does.
    visual: false,
    layout: "padded",
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof RepositoryInventory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {};

export const CandidateSearch: Story = {
  play: async ({ canvas }) => {
    const search = canvas.getByRole("textbox", { name: "Search UI inventory" });
    await userEvent.type(search, "fde-map-vite");
    await expect(canvas.getByText("fde-map-vite")).toBeVisible();
  },
};
