import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { sharedCoreProfile } from "../../foundations/design-profile";
import { WorkspaceProvider } from "../../foundations/WorkspaceProvider";
import { DataStateView } from "./DataStateView";

// A profile whose authority forbids placeholder bars: loading is said in words.
const sayLoadingProfile = { ...sharedCoreProfile, id: "say-loading", states: { loading: "message" as const } };

// A nested provider follows the mode the story runs in, as the preview's does.
const outerMode = (globals: Record<string, unknown>) =>
  (globalThis as { __workspaceColorMode?: "light" | "dark" }).__workspaceColorMode ??
  (globals.colorMode === "dark" ? "dark" : "light");


const meta = {
  title: "Shared Core/Components/Notifications and status/Loading, empty and error wrapper",
  component: DataStateView,
  parameters: {
    a11y: { test: "error" },
  },
  args: {
    children: <p>Plant readings render here once the data is ready.</p>,
  },
} satisfies Meta<typeof DataStateView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: { status: "ready" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/render here once the data is ready/)).toBeVisible();
  },
};

export const Loading: Story = {
  args: { status: "loading", loadingLabel: "Loading plant readings" },
  play: async ({ canvas }) => {
    const region = canvas.getByRole("status");
    await expect(region).toHaveAttribute("aria-busy", "true");
    await expect(region).toHaveTextContent("Loading plant readings");
    await expect(canvas.queryByText(/render here once/)).not.toBeInTheDocument();
  },
};

export const LoadingInWords: Story = {
  name: "Loading, said in words",
  args: { status: "loading", loadingLabel: "Connecting the plant readings" },
  render: (args, { globals }) => (
    <WorkspaceProvider profile={sayLoadingProfile} mode={outerMode(globals)}>
      <DataStateView {...args} />
      <DataStateView {...args} variant="inline" loadingLabel="Loading the strip" />
    </WorkspaceProvider>
  ),
  play: async ({ canvas }) => {
    const [block, inline] = canvas.getAllByRole("status");
    await expect(block).toHaveAttribute("aria-busy", "true");
    // The words are visible, and no placeholder shapes stand in for data.
    await expect(block).toHaveTextContent("Connecting the plant readings…");
    await expect(block).toBeVisible();
    await expect(inline).toHaveTextContent("Loading the strip…");
    await expect(canvas.queryByText(/render here once/)).not.toBeInTheDocument();
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    status: "error",
    errorTitle: "Plant readings could not be loaded",
    errorDescription: "The historian connection timed out. Check the source, then try again.",
    onRetry: fn(),
  },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
};

export const Empty: Story = {
  args: {
    status: "empty",
    emptyTitle: "No plant readings",
    emptyDescription: "Select another period or connect a source with plant measurements.",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("No plant readings")).toBeVisible();
    await expect(canvas.getByText(/connect a source/)).toBeVisible();
  },
};

export const InlineStates: Story = {
  name: "Inline variant",
  render: () => (
    <div style={{ display: "grid", gap: 12 }}>
      <DataStateView variant="inline" status="loading" loadingLabel="Loading readings" />
      <DataStateView
        variant="inline"
        status="error"
        errorTitle="Readings unavailable"
        onRetry={() => undefined}
      />
      <DataStateView variant="inline" status="empty" emptyTitle="No readings" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Readings unavailable");
    await expect(canvas.getByRole("button", { name: "Try again" })).toBeVisible();
    await expect(canvas.getByText("No readings")).toBeVisible();
  },
};
