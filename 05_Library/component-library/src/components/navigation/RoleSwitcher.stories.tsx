import { Building20Regular, Drop20Regular, Shield20Regular } from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { RoleSwitcher } from "./RoleSwitcher";

const options = [
  {
    id: "plant",
    label: "Plant operations manager",
    initials: "PO",
    description: "Decides water efficiency and treatment findings for the selected plant.",
    badge: "Plant view",
    icon: <Drop20Regular />,
  },
  {
    id: "corporate",
    label: "Corporate water lead",
    initials: "CW",
    description: "Reviews shared evidence across plants and operating units.",
    badge: "Corporate view",
    icon: <Building20Regular />,
  },
  {
    id: "assurance",
    label: "Data assurance reviewer",
    initials: "DA",
    description: "Inspects source coverage, rule versions and unresolved validation checks.",
    badge: "Oversight view",
    icon: <Shield20Regular />,
  },
];

function RoleSwitcherDemo() {
  const [value, setValue] = useState("plant");
  return (
    <RoleSwitcher
      options={options}
      value={value}
      onChange={setValue}
      ariaLabel="Switch water operations role"
    />
  );
}

const meta = {
  title: "Shared Core/Components/Navigation/Role switcher",
  component: RoleSwitcherDemo,
  parameters: {
    a11y: {
      test: "error",
      // Fluent's focus-trap sentinels inside an open menu are not user content.
      context: { exclude: [["[data-tabster-dummy]"]] },
    },
  },
} satisfies Meta<typeof RoleSwitcherDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Expanded: Story = {
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Plant operations manager/ }),
    );
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      await body.findByRole("menuitemradio", { name: /Corporate water lead/ }),
    );
    await expect(
      canvas.getByRole("button", { name: /Corporate water lead/ }),
    ).toBeVisible();
  },
};

export const Compact: Story = {
  render: () => (
    <RoleSwitcher
      options={options}
      value="corporate"
      onChange={fn()}
      compact
    />
  ),
};
