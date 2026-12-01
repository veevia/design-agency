import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import { sharedCoreProfile } from "../../foundations/design-profile";
import { WorkspaceProvider } from "../../foundations/WorkspaceProvider";
import { SegmentedControl } from "./SegmentedControl";

// A profile that asks for the filled segment recipe, as a product system can.
const filledProfile = { ...sharedCoreProfile, id: "filled-segments", controls: { segments: "filled" as const } };

// A nested provider follows the mode the story runs in, as the preview's does.
const outerMode = (globals: Record<string, unknown>) =>
  (globalThis as { __workspaceColorMode?: "light" | "dark" }).__workspaceColorMode ??
  (globals.colorMode === "dark" ? "dark" : "light");


const cadences = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "quarter", label: "Quarter", disabled: true },
] as const;

type Cadence = (typeof cadences)[number]["value"];

function CadenceDemo({ fill }: { fill?: boolean }) {
  const [value, setValue] = useState<Cadence>("week");
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <SegmentedControl
        options={cadences}
        value={value}
        onChange={setValue}
        ariaLabel="Reading cadence"
        fill={fill}
      />
      <p>Readings by {cadences.find((option) => option.value === value)?.label.toLowerCase()}</p>
    </div>
  );
}

const meta = {
  title: "Shared Core/Components/Buttons and actions/Segmented view switch",
  component: CadenceDemo,
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof CadenceDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Cadence: Story = {
  play: async ({ canvas }) => {
    const week = canvas.getByRole("radio", { name: "Week" });
    await expect(week).toHaveAttribute("aria-checked", "true");
    await expect(week).toHaveAttribute("tabindex", "0");
    week.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("radio", { name: "Month" })).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("radio", { name: "Day" })).toHaveAttribute("aria-checked", "true");
    await expect(canvas.getByRole("radio", { name: "Quarter" })).toBeDisabled();
    await expect(canvas.getByText("Readings by day")).toBeVisible();
  },
};

export const FillWidth: Story = {
  args: { fill: true },
};

export const FilledRecipe: Story = {
  name: "Filled, by profile recipe",
  render: (_, { globals }) => (
    <WorkspaceProvider profile={filledProfile} mode={outerMode(globals)}>
      <CadenceDemo />
    </WorkspaceProvider>
  ),
  play: async ({ canvas }) => {
    const week = canvas.getByRole("radio", { name: "Week" });
    await expect(week).toHaveAttribute("aria-checked", "true");
    // The selected segment is filled: its text is lighter than its fill.
    const style = getComputedStyle(week);
    await expect(style.backgroundColor).not.toBe(getComputedStyle(canvas.getByRole("radio", { name: "Day" })).backgroundColor);
  },
};
