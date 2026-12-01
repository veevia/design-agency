import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { HtmlPrototypeFrame } from "./HtmlPrototypeFrame";

const meta = {
  title: "Shared Core/Components/Cards and containers/HTML prototype embed frame",
  component: HtmlPrototypeFrame,
  tags: ["autodocs"],
  args: {
    title: "Sample HTML-only prototype",
    height: 520,
  },
  parameters: {
    layout: "padded",
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof HtmlPrototypeFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const StaticDocument: Story = {
  args: {
    src: "/prototypes/sample.html",
    caption: "A complete standalone HTML prototype remains directly openable.",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByTitle("Sample HTML-only prototype"),
    ).toBeVisible();
  },
};

export const InlineDocument: Story = {
  args: {
    srcDoc: `
      <!doctype html>
      <html lang="en">
        <head>
          <style>
            body {
              margin: 0;
              min-height: 100vh;
              display: grid;
              place-items: center;
              background: #fafafa;
              color: #171717;
              font-family: system-ui, sans-serif;
            }
            main { width: min(640px, calc(100% - 48px)); }
            h1 { font-size: 2rem; letter-spacing: -0.04em; }
            button {
              min-height: 44px;
              padding: 0 20px;
              border: 0;
              border-radius: 6px;
              background: #171717;
              color: #ffffff;
            }
          </style>
        </head>
        <body>
          <main>
            <h1>Inline HTML prototype</h1>
            <p>Use synthetic markup for a catalog sample without importing project data.</p>
            <button type="button">Continue</button>
          </main>
        </body>
      </html>
    `,
    caption: "Use srcDoc for small synthetic examples and state matrices.",
  },
};
