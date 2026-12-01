import { Building20Regular, Drop20Regular, Globe20Regular } from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { ContextBadge, ContextSwitcher, type ContextSwitcherOption } from "./ContextSwitcher";

const plants: ContextSwitcherOption[] = [
  {
    id: "north-valley",
    label: "North Valley production plant",
    shortLabel: "North Valley",
    description: "Two RO trains, municipal source, 24 hourly readings.",
    meta: "Plant · Western operating unit",
    icon: <Drop20Regular />,
    badges: [<ContextBadge key="last">Last used</ContextBadge>],
  },
  {
    id: "lakeside",
    label: "Lakeside distribution center",
    shortLabel: "Lakeside",
    description: "Groundwater source, daily readings only.",
    meta: "Plant · Central operating unit",
    icon: <Building20Regular />,
  },
  {
    id: "network",
    label: "All plants in the network",
    description: "Read-only roll-up; decisions stay with each plant.",
    meta: "Network view",
    icon: <Globe20Regular />,
    disabled: true,
  },
];

function ContextSwitcherDemo({
  media,
  initialValue = "north-valley",
}: {
  media?: "icon" | "avatar";
  initialValue?: string;
}) {
  const [value, setValue] = useState(initialValue);
  return (
    <ContextSwitcher
      options={plants}
      value={value}
      onChange={setValue}
      ariaLabel="Switch plant"
      placeholder="Choose plant"
      media={media}
    />
  );
}

const meta = {
  title: "Shared Core/Components/Navigation/Context menu switcher",
  component: ContextSwitcherDemo,
  parameters: {
    a11y: {
      test: "error",
      // Fluent's focus-trap sentinels inside an open menu are not user content.
      context: { exclude: [["[data-tabster-dummy]"]] },
    },
  },
} satisfies Meta<typeof ContextSwitcherDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const IconMedia: Story = {
  args: { media: "icon" },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: /North Valley/ }));
    const body = within(canvasElement.ownerDocument.body);
    await expect(
      await body.findByRole("menuitemradio", { name: /North Valley production plant/ }),
    ).toHaveAttribute("aria-checked", "true");
    await expect(
      body.getByRole("menuitemradio", { name: /All plants in the network/ }),
    ).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(canvas.getByRole("button", { name: /Lakeside/ })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: /Lakeside/ }));
    await expect(
      await body.findByRole("menuitemradio", { name: /Lakeside distribution center/ }),
    ).toHaveAttribute("aria-checked", "true");
    await expect(
      body.getByRole("menuitemradio", { name: /North Valley production plant/ }),
    ).toHaveAttribute("aria-checked", "false");
    // Left open so the visual reference records the checked item.
  },
};

export const NothingChosen: Story = {
  name: "Nothing chosen yet",
  args: { initialValue: "" },
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole("button", { name: /Choose plant/ });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    const items = await body.findAllByRole("menuitemradio");
    for (const item of items) await expect(item).toHaveAttribute("aria-checked", "false");
    await userEvent.click(body.getByRole("menuitemradio", { name: /Lakeside/ }));
    await expect(canvas.getByRole("button", { name: /Lakeside/ })).toBeVisible();
  },
};

export const AvatarMedia: Story = {
  args: { media: "avatar" },
};
