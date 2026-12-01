import { Button } from "@fluentui/react-components";
import { ArrowDownload20Regular } from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { MonitorToolbar } from "./MonitorToolbar";

const periods = [
  { id: "day", label: "Daily" },
  { id: "week", label: "Weekly" },
  { id: "month", label: "Monthly" },
];

function MonitorToolbarDemo() {
  const [period, setPeriod] = useState("day");
  const [date, setDate] = useState("2026-07-31");
  const step = (direction: number) => {
    const current = new Date(`${date}T12:00:00Z`);
    const amount = period === "month" ? 30 : period === "week" ? 7 : 1;
    current.setUTCDate(current.getUTCDate() + amount * direction);
    setDate(current.toISOString().slice(0, 10));
  };

  return (
    <MonitorToolbar
      periods={periods}
      selectedPeriod={period}
      onPeriodChange={setPeriod}
      dateValue={date}
      onDateChange={setDate}
      onPrevious={() => step(-1)}
      onNext={() => step(1)}
      canNext={date < "2026-07-31"}
      summary="Water and conductivity evidence through Jul 31, 2026."
      actions={
        <Button
          appearance="secondary"
          icon={<ArrowDownload20Regular />}
          onClick={fn()}
        >
          Download CSV
        </Button>
      }
    />
  );
}

const meta = {
  title: "Shared Core/Components/Buttons and actions/Period and date toolbar",
  component: MonitorToolbarDemo,
  parameters: {
    a11y: {
      test: "error",
      context: {
        exclude: [["[data-tabster-dummy]"]],
      },
    },
  },
} satisfies Meta<typeof MonitorToolbarDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DailyMonitor: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Weekly" }));
    await expect(canvas.getByRole("tab", { name: "Weekly" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Previous week" }));
    await expect(canvas.getByLabelText("Monitor date")).toHaveValue("2026-07-24");
  },
};

export const ReadOnlyRange: Story = {
  render: () => (
    <MonitorToolbar
      periods={periods}
      selectedPeriod="month"
      onPeriodChange={fn()}
      dateValue="2026-07-31"
      dateLabel="Month"
      canPrevious={false}
      canNext={false}
      summary="The connected source contains one complete month."
    />
  ),
};
