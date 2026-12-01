import { Card } from "@fluentui/react-components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { HorizontalScroller } from "./HorizontalScroller";

function HorizontalScrollerGallery() {
  return (
    <HorizontalScroller ariaLabel="Persona cards">
      {Array.from({ length: 8 }, (_, index) => (
        <Card
          key={index}
          style={{ width: 220, minHeight: 160, padding: 20 }}
        >
          <strong>Journey stage {index + 1}</strong>
          <p>Horizontally scrollable persona, journey or status card.</p>
        </Card>
      ))}
    </HorizontalScroller>
  );
}

const meta = {
  title: "Shared Core/Components/Navigation/Horizontal overflow scroller",
  component: HorizontalScrollerGallery,
  parameters: {
    layout: "fullscreen",
    a11y: { test: "error" },
  },
} satisfies Meta<typeof HorizontalScrollerGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gallery: Story = {
  // The scroll buttons follow the position and the play returns to the start.
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", { name: "Persona cards" });
    // At the start only the forward button is exposed; the hidden one leaves
    // the accessibility tree and the tab order.
    await expect(
      canvas.queryByRole("button", { name: "Persona cards: scroll left" }),
    ).toBeNull();

    await userEvent.click(
      canvas.getByRole("button", { name: "Persona cards: scroll right" }),
    );
    await waitFor(() => expect(region.scrollLeft).toBeGreaterThan(0));
    const back = await canvas.findByRole("button", {
      name: "Persona cards: scroll left",
    });
    await expect(back).toHaveAttribute("tabindex", "0");

    await userEvent.click(back);
    await waitFor(() => expect(region.scrollLeft).toBe(0));
    await waitFor(() =>
      expect(
        canvas.queryByRole("button", { name: "Persona cards: scroll left" }),
      ).toBeNull(),
    );
  },
};
