import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { FilterChipGroup } from "./FilterChipGroup";

const options = [
  { value: "all", label: "All" },
  { value: "regulatory", label: "Regulatory" },
  { value: "scientific", label: "Scientific" },
  { value: "supplier", label: "Supplier" },
];

const meta = {
  title: "Shared Core/Components/Buttons and actions/Filter chip group",
  component: FilterChipGroup,
  args: {
    options,
    value: "all",
    onChange: fn(),
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof FilterChipGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SingleSelect: Story = {
  render: (args) => {
    const [value, setValue] = useState("all");
    return <FilterChipGroup {...args} value={value} onChange={setValue} />;
  },
};

export const MultiSelect: Story = {
  args: {
    multiSelect: true,
    values: ["regulatory", "scientific"],
    onChange: fn(),
  },
  play: async ({ args, canvas }) => {
    const group = canvas.getByRole("group", { name: "Filter" });
    await expect(group).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Regulatory" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByRole("button", { name: "Supplier" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Supplier" }));
    await expect(args.onChange).toHaveBeenCalledWith("supplier");

    canvas.getByRole("button", { name: "Scientific" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onChange).toHaveBeenLastCalledWith("scientific");
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};

function RemovableFilters({
  onRemove,
}: {
  onRemove: (value: string) => void;
}) {
  const [values, setValues] = useState(["regulatory", "scientific", "supplier"]);
  return (
    <FilterChipGroup
      ariaLabel="Active filters"
      multiSelect
      options={options
        .filter((option) => values.includes(option.value))
        .map((option) => ({ ...option, removable: true }))}
      values={values}
      onRemove={(value) => {
        onRemove(value);
        setValues((current) => current.filter((item) => item !== value));
      }}
    />
  );
}

export const RemovableActiveFilters: Story = {
  name: "Removable active filters",
  args: {
    onRemove: fn(),
  },
  render: (args) => <RemovableFilters onRemove={args.onRemove ?? (() => {})} />,
  play: async ({ args, canvas }) => {
    // Fluent names the dismiss button "<chip label> <aria-label>".
    await userEvent.click(canvas.getByRole("button", { name: "Remove Regulatory" }));
    await expect(args.onRemove).toHaveBeenCalledOnce();
    await expect(args.onRemove).toHaveBeenCalledWith("regulatory");
    await expect(canvas.queryByRole("button", { name: "Regulatory" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Scientific" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Supplier" })).toBeVisible();
    // Removable chips are not toggles, so they carry no pressed state.
    await expect(canvas.getByRole("button", { name: "Scientific" })).not.toHaveAttribute(
      "aria-pressed",
    );

    // Keyboard: Delete removes the focused chip and focus moves to its neighbour.
    canvas.getByRole("button", { name: "Scientific" }).focus();
    await userEvent.keyboard("{Delete}");
    await expect(args.onRemove).toHaveBeenLastCalledWith("scientific");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Supplier" })).toHaveFocus(),
    );
  },
};
