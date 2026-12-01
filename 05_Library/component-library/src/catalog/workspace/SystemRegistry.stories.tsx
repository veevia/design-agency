import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { SystemRegistry } from "./SystemRegistry";

const meta = {
  title: "Workspace/Overview/Component explorer",
  component: SystemRegistry,
  parameters: {
    // Generated from repository data: pixels change whenever the repository does.
    visual: false,
    layout: "padded",
    a11y: {
      test: "error",
      context: {
        exclude: [["[data-tabster-dummy]"]],
      },
    },
  },
} satisfies Meta<typeof SystemRegistry>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvasElement.querySelector('[data-design-profile="shared-core"]'),
    ).toBeInTheDocument();
    const search = canvas.getByRole("textbox", {
      name: "Search system registry",
    });
    await userEvent.type(search, "WorkspaceShell");
    await expect(canvas.getByText("workspace-shell")).toBeVisible();
  },
};
