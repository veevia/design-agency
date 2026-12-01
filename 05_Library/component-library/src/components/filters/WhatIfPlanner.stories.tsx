import { tokens } from "@fluentui/react-components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { WhatIfPlanner, type WhatIfField } from "./WhatIfPlanner";

const baseline = {
  demand: 8,
  leadTime: 21,
  safetyStock: 2,
  utilization: 85,
};

type Scenario = typeof baseline;

const onChange = fn();
const onReset = fn();

function ScenarioPreview({ scenario }: { scenario: Scenario }) {
  const weeklyDemand = 1200 * (1 + scenario.demand / 100);
  const coverWeeks = scenario.safetyStock + (scenario.utilization - 70) / 10;
  const leadWeeks = scenario.leadTime / 7;
  const fillRate = Math.max(70, Math.min(99.5, 99.5 - Math.max(0, leadWeeks - coverWeeks) * 6));
  const inventory = Math.round(weeklyDemand * scenario.safetyStock);
  const rows = [
    { label: "Weekly demand", value: `${Math.round(weeklyDemand).toLocaleString("en-US")} units` },
    { label: "Safety stock on hand", value: `${inventory.toLocaleString("en-US")} units` },
    { label: "Projected fill rate", value: `${fillRate.toFixed(1)}%` },
  ];
  return (
    <dl style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: "8px 16px", margin: 0 }}>
      {rows.map((row) => (
        <div key={row.label} style={{ display: "contents" }}>
          <dt style={{ color: "var(--color-ink-secondary)" }}>{row.label}</dt>
          <dd style={{ margin: 0, fontWeight: tokens.fontWeightSemibold, fontVariantNumeric: "tabular-nums", textAlign: "right" }}>
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function WhatIfPlannerDemo({ withPreview = true }: { withPreview?: boolean }) {
  const [scenario, setScenario] = useState<Scenario>(baseline);
  const fields: WhatIfField[] = [
    {
      id: "demand",
      label: "Demand change",
      unit: "%",
      min: -50,
      max: 50,
      value: scenario.demand,
      hint: "Versus the trailing 12-month average.",
    },
    {
      id: "leadTime",
      label: "Supplier lead time",
      unit: "days",
      min: 1,
      max: 120,
      value: scenario.leadTime,
    },
    {
      id: "safetyStock",
      label: "Safety stock",
      unit: "weeks",
      min: 0,
      max: 12,
      step: 0.5,
      value: scenario.safetyStock,
    },
    {
      id: "utilization",
      label: "Line utilization cap",
      unit: "%",
      min: 50,
      max: 100,
      value: scenario.utilization,
      hint: "Above 95% leaves no room for changeovers.",
    },
  ];

  return (
    <WhatIfPlanner
      title="Supply scenario"
      description="Adjust the assumptions to see how fill rate and stock respond. Nothing is saved until you apply the plan."
      fields={fields}
      onChange={(id, value) => {
        setScenario((current) => ({ ...current, [id]: value }));
        onChange(id, value);
      }}
      onReset={() => {
        setScenario(baseline);
        onReset();
      }}
      validate={(id, value) =>
        id === "safetyStock" && value < 1 && scenario.leadTime > 30
          ? "Keep at least 1 week of stock while lead time is over 30 days."
          : undefined
      }
      preview={withPreview ? <ScenarioPreview scenario={scenario} /> : undefined}
      previewLabel="Projected result"
    />
  );
}

const meta = {
  title: "Shared Core/Components/Buttons and actions/What-if parameter bar",
  component: WhatIfPlannerDemo,
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof WhatIfPlannerDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SupplyScenario: Story = {
  play: async ({ canvas }) => {
    const demand = canvas.getByRole("spinbutton", { name: /Demand change/ });
    demand.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(onChange).toHaveBeenLastCalledWith("demand", 9);
    await expect(canvas.getByText("1,308 units")).toBeVisible();

    const leadTime = canvas.getByRole("spinbutton", { name: /Supplier lead time/ });
    await userEvent.clear(leadTime);
    await userEvent.type(leadTime, "240");
    await userEvent.tab();
    await expect(await canvas.findByText("Enter a value from 1 to 120 days.")).toBeVisible();
    await expect(leadTime).toHaveAttribute("aria-invalid", "true");
    await expect(leadTime).toHaveValue("240");
    await expect(onChange).not.toHaveBeenCalledWith("leadTime", 240);
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "1 value needs attention. The preview uses the last valid entries.",
    );

    await userEvent.click(canvas.getByRole("button", { name: "Reset to baseline" }));
    await expect(onReset).toHaveBeenCalledTimes(1);
    await expect(canvas.queryByText("Enter a value from 1 to 120 days.")).toBeNull();
    await expect(leadTime).toHaveValue("21");
    await expect(canvas.getByText("1,296 units")).toBeVisible();
  },
};

export const DependentRule: Story = {
  play: async ({ canvas }) => {
    const leadTime = canvas.getByRole("spinbutton", { name: /Supplier lead time/ });
    await userEvent.clear(leadTime);
    await userEvent.type(leadTime, "45");
    await userEvent.tab();
    const safetyStock = canvas.getByRole("spinbutton", { name: /Safety stock/ });
    await userEvent.clear(safetyStock);
    await userEvent.type(safetyStock, "0.5");
    await userEvent.tab();
    await expect(
      await canvas.findByText("Keep at least 1 week of stock while lead time is over 30 days."),
    ).toBeVisible();
    await expect(safetyStock).toHaveValue("0.5");
    await expect(onChange).not.toHaveBeenCalledWith("safetyStock", 0.5);

    await userEvent.clear(leadTime);
    await userEvent.type(leadTime, "21");
    await userEvent.tab();
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("safetyStock", 0.5));
    await expect(
      canvas.queryByText("Keep at least 1 week of stock while lead time is over 30 days."),
    ).toBeNull();
    await expect(safetyStock).toHaveValue("0.5");
    await expect(canvas.getByText("648 units")).toBeVisible();
  },
};

export const RetypeCommittedValue: Story = {
  name: "Retype the committed value",
  play: async ({ canvas }) => {
    const leadTime = canvas.getByRole("spinbutton", { name: /Supplier lead time/ });
    const message = "Enter a value from 1 to 120 days.";
    const callsFor21 = () =>
      onChange.mock.calls.filter(([id, value]) => id === "leadTime" && value === 21).length;

    await userEvent.clear(leadTime);
    await userEvent.type(leadTime, "240");
    await userEvent.tab();
    await expect(await canvas.findByText(message)).toBeVisible();

    const before = callsFor21();
    await userEvent.clear(leadTime);
    await userEvent.type(leadTime, "21");
    await userEvent.tab();
    await waitFor(() => expect(canvas.queryByText(message)).toBeNull());
    await expect(leadTime).toHaveValue("21");
    await expect(leadTime).not.toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByRole("status")).toHaveTextContent("All assumptions are within range.");
    await expect(callsFor21() - before).toBe(1);

    await userEvent.clear(leadTime);
    await userEvent.type(leadTime, "0{Enter}");
    await expect(await canvas.findByText(message)).toBeVisible();
    await userEvent.clear(leadTime);
    await userEvent.type(leadTime, "21{Enter}");
    await waitFor(() => expect(canvas.queryByText(message)).toBeNull());
    await expect(leadTime).toHaveValue("21");
  },
};

export const WithoutPreview: Story = {
  args: { withPreview: false },
};
