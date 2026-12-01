import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import { ChoiceCardGroup, type ChoiceCardGroupProps } from "./ChoiceCardGroup";

function Controlled<Value extends string>(props: Omit<ChoiceCardGroupProps<Value>, "value" | "onChange"> & { initial?: Value }) {
  const [value, setValue] = useState<Value | null>(props.initial ?? null);
  return <ChoiceCardGroup {...props} value={value} onChange={setValue} />;
}

const decisions = [
  { value: "confirm", title: "Confirm", description: "The AI is right: a real rise in water use." },
  { value: "adjust", title: "Adjust", description: "Real signal, another class." },
  { value: "reject", title: "Reject", description: "Not a real issue, such as expected variation." },
] as const;

const meta = {
  title: "Shared Core/Components/Inputs and forms/Consequence choice cards",
  component: ChoiceCardGroup,
  args: {
    label: "Is the AI right?",
    options: decisions,
    value: null,
    onChange: () => {},
  },
} satisfies Meta<typeof ChoiceCardGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decision: Story = {
  render: () => <Controlled label="Is the AI right?" options={decisions} />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Is the AI right?" });
    // Nothing is preselected.
    for (const radio of canvas.getAllByRole("radio")) await expect(radio).not.toBeChecked();
    await userEvent.click(canvas.getByText("Adjust"));
    await expect(canvas.getByRole("radio", { name: /^Adjust/ })).toBeChecked();
    // Arrow keys move the choice, as in any radio group.
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("radio", { name: /^Reject/ })).toBeChecked();
    await expect(group.querySelector("[data-chosen]")).toHaveTextContent("Reject");
  },
};

export const CaseDestination: Story = {
  name: "Case destination",
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <Controlled
        label="Case destination"
        layout="grid"
        initial="new"
        options={[
          { value: "new", title: "Create new case", description: "Opens on Assess, with its owner and team." },
          { value: "existing", title: "Add to existing case", description: "No open case to join.", disabled: true },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: /^Create new case/ })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: /^Add to existing case/ })).toBeDisabled();
  },
};

export const RequiredWithError: Story = {
  name: "Required with error",
  render: () => (
    <Controlled
      label="What do you do next?"
      required
      error="Choose a review to continue."
      options={[
        { value: "follow", title: "Follow up", description: "Work on it with the plant in a case." },
        { value: "watch", title: "Watch", description: "Review it again by a date." },
        { value: "close", title: "Close", description: "No action from your team." },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: /What do you do next\?/ });
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).toHaveAccessibleDescription("Choose a review to continue.");
  },
};
