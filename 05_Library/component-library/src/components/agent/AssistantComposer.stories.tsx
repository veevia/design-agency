import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { AssistantComposer } from "./AssistantComposer";

const onSubmit = fn();

const meta = {
  title: "Shared Core/Components/Inputs and forms/AI assistant prompt composer",
  component: AssistantComposer,
  args: {
    value: "",
    onChange: fn(),
    onSubmit,
    onSources: fn(),
    onAgents: fn(),
  },
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof AssistantComposer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [value, setValue] = useState("");
    return <AssistantComposer {...args} value={value} onChange={setValue} />;
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", {
      name: "Message the assistant",
    });
    await userEvent.type(input, "Summarize the evidence for review");
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(onSubmit).toHaveBeenCalledWith(
      "Summarize the evidence for review",
    );
  },
};

export const Compact: Story = {
  render: (args) => {
    const [value, setValue] = useState("Review the latest finding");
    return (
      <AssistantComposer
        {...args}
        value={value}
        onChange={setValue}
        compact
      />
    );
  },
};
