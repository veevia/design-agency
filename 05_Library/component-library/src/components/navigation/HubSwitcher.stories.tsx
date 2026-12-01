import {
  Home20Regular,
  Drop20Regular,
  DocumentCheckmark20Regular,
} from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { HubSwitcher } from "./HubSwitcher";

const options = [
  {
    id: "regulatory",
    label: "Regulatory risk hub",
    shortLabel: "Regulatory",
    description: "Regulatory and scientific signals",
    icon: <Home20Regular />,
    lastUsed: true,
  },
  {
    id: "supplier",
    label: "Supplier risk hub",
    shortLabel: "Supplier",
    description: "Supplier risk and CoA verification",
    icon: <DocumentCheckmark20Regular />,
  },
  {
    id: "water",
    label: "Water operations hub",
    shortLabel: "Water",
    description: "Water use and treatment quality",
    icon: <Drop20Regular />,
  },
];

const meta = {
  title: "Shared Core/Components/Navigation/Hub switcher",
  component: HubSwitcher,
  args: {
    options,
    value: "regulatory",
    onChange: fn(),
  },
  parameters: {
    a11y: {
      test: "error",
      // Fluent's focus-trap sentinels inside an open menu are not user content.
      context: { exclude: [["[data-tabster-dummy]"]] },
    },
  },
} satisfies Meta<typeof HubSwitcher>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Expanded: Story = {
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Regulatory/ }));
    const body = within(canvasElement.ownerDocument.body);
    await expect(
      await body.findByRole("menuitemradio", { name: /Regulatory risk hub/ }),
    ).toHaveAttribute("aria-checked", "true");
    await userEvent.click(body.getByRole("menuitemradio", { name: /Supplier risk hub/ }));
    await expect(args.onChange).toHaveBeenCalledWith("supplier");
  },
};

export const Compact: Story = {
  args: {
    compact: true,
  },
};
