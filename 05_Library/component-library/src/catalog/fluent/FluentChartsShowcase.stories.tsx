"use client";

import {
  AreaChart,
  DonutChart,
  GaugeChart,
  GroupedVerticalBarChart,
  LineChart,
  VerticalBarChart,
  VerticalStackedBarChart,
} from "@fluentui/react-charts";
import { Card, Caption1, makeStyles, tokens, Title3 } from "@fluentui/react-components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { chartAxisText } from "../../foundations/style-recipes";
import { useMeasuredWidth } from "../../foundations/useMeasuredWidth";
import { useEffect, useState } from "react";

const useStyles = makeStyles({
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(360px, 100%), 1fr))",
    gap: tokens.spacingHorizontalL,
  },
  card: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingHorizontalL,
    border: `${tokens.strokeWidthThin} solid var(--color-line-soft)`,
    boxShadow: "none",
  },
  plot: {
    minWidth: 0,
    height: "220px",
  },
  chart: {
    height: "100%",
    ...chartAxisText,
  },
  donutRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalXL,
  },
  note: {
    color: "var(--color-ink-muted)",
  },
});

function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}

type ChartCategory = "lines-and-areas" | "bars" | "donut-and-gauge";

function FluentChartsGallery({ category = "lines-and-areas" }: { category?: ChartCategory }) {
  const styles = useStyles();
  const ready = useReady();
  const [refA, widthA] = useMeasuredWidth<HTMLDivElement>(420);
  const [refB, widthB] = useMeasuredWidth<HTMLDivElement>(420);

  if (category === "bars") {
    return (
      <div className={styles.grid}>
        <Card className={styles.card} appearance="outline">
          <Title3 as="h3">Vertical bar and grouped comparison</Title3>
          <Caption1 className={styles.note}>
            Fluent GroupedVerticalBarChart comparing actual vs target across regions
          </Caption1>
          <div className={styles.plot} ref={refA} role="img" aria-label="Grouped vertical bar chart comparing actual and target values across four regions">
            <div className={styles.chart} ref={(n) => n?.setAttribute("inert", "")} aria-hidden>
              {ready ? (
                <GroupedVerticalBarChart
                  width={widthA}
                  height={220}
                  hideLegend
                  hideTooltip
                  barWidth={16}
                  margins={{ top: 26, right: 12, bottom: 28, left: 44 }}
                  data={[
                    {
                      name: "North",
                      series: [
                        { key: "actual", data: 82, legend: "Actual", color: "var(--color-ink)" },
                        { key: "target", data: 75, legend: "Target", color: "var(--color-line-strong)" },
                      ],
                    },
                    {
                      name: "Central",
                      series: [
                        { key: "actual", data: 68, legend: "Actual", color: "var(--color-ink)" },
                        { key: "target", data: 70, legend: "Target", color: "var(--color-line-strong)" },
                      ],
                    },
                    {
                      name: "South",
                      series: [
                        { key: "actual", data: 94, legend: "Actual", color: "var(--color-warning)" },
                        { key: "target", data: 78, legend: "Target", color: "var(--color-line-strong)" },
                      ],
                    },
                    {
                      name: "West",
                      series: [
                        { key: "actual", data: 71, legend: "Actual", color: "var(--color-ink)" },
                        { key: "target", data: 72, legend: "Target", color: "var(--color-line-strong)" },
                      ],
                    },
                  ]}
                />
              ) : null}
            </div>
          </div>
        </Card>

        <Card className={styles.card} appearance="outline">
          <Title3 as="h3">Stacked composition bars</Title3>
          <Caption1 className={styles.note}>
            Fluent VerticalStackedBarChart breaking total volume into stage shares
          </Caption1>
          <div className={styles.plot} ref={refB} role="img" aria-label="Stacked bar chart showing stage volume across four quarters">
            <div className={styles.chart} ref={(n) => n?.setAttribute("inert", "")} aria-hidden>
              {ready ? (
                <VerticalStackedBarChart
                  width={widthB}
                  height={220}
                  hideLegend
                  hideTooltip
                  hideLabels
                  barWidth={24}
                  margins={{ top: 12, right: 12, bottom: 28, left: 44 }}
                  data={[
                    {
                      xAxisPoint: "Q1",
                      chartData: [
                        { legend: "Core", data: 48, color: "var(--color-ink)" },
                        { legend: "Reserve", data: 22, color: "var(--color-line-strong)" },
                      ],
                    },
                    {
                      xAxisPoint: "Q2",
                      chartData: [
                        { legend: "Core", data: 52, color: "var(--color-ink)" },
                        { legend: "Reserve", data: 24, color: "var(--color-line-strong)" },
                      ],
                    },
                    {
                      xAxisPoint: "Q3",
                      chartData: [
                        { legend: "Core", data: 61, color: "var(--color-ink)" },
                        { legend: "Reserve", data: 29, color: "var(--color-warning)" },
                      ],
                    },
                    {
                      xAxisPoint: "Q4",
                      chartData: [
                        { legend: "Core", data: 50, color: "var(--color-ink)" },
                        { legend: "Reserve", data: 21, color: "var(--color-line-strong)" },
                      ],
                    },
                  ]}
                />
              ) : null}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (category === "donut-and-gauge") {
    return (
      <div className={styles.grid}>
        <Card className={styles.card} appearance="outline">
          <Title3 as="h3">Part-to-whole donut chart</Title3>
          <Caption1 className={styles.note}>
            Fluent DonutChart for categorical share of a single total
          </Caption1>
          <div className={styles.donutRow} role="img" aria-label="Donut chart showing 62% verified, 26% needs review and 12% needs action">
            <div ref={(n) => n?.setAttribute("inert", "")} aria-hidden>
              {ready ? (
                <DonutChart
                  width={180}
                  height={180}
                  innerRadius={54}
                  hideLegend
                  hideTooltip
                  hideLabels
                  valueInsideDonut="100%"
                  data={{
                    chartTitle: "Verification breakdown",
                    chartData: [
                      { legend: "Verified", data: 62, color: "var(--color-ink)" },
                      { legend: "Needs review", data: 26, color: "var(--color-warning)" },
                      { legend: "Needs action", data: 12, color: "var(--color-error)" },
                    ],
                  }}
                />
              ) : null}
            </div>
            <Caption1>62% Verified · 26% Needs review · 12% Needs action</Caption1>
          </div>
        </Card>

        <Card className={styles.card} appearance="outline">
          <Title3 as="h3">Segmented threshold gauge</Title3>
          <Caption1 className={styles.note}>
            Fluent GaugeChart plotting a single utilization reading against bands
          </Caption1>
          <div className={styles.donutRow} role="img" aria-label="Gauge chart at 74 percent across clear, warning and limit bands">
            <div ref={(n) => n?.setAttribute("inert", "")} aria-hidden>
              {ready ? (
                <GaugeChart
                  width={200}
                  height={160}
                  chartValue={74}
                  hideLegend
                  hideTooltip
                  segments={[
                    { size: 60, legend: "Clear", color: "var(--color-line-strong)" },
                    { size: 25, legend: "Needs review", color: "var(--color-warning)" },
                    { size: 15, legend: "Needs action", color: "var(--color-error)" },
                  ]}
                />
              ) : null}
            </div>
            <Caption1>74 of 100 capacity threshold</Caption1>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      <Card className={styles.card} appearance="outline">
        <Title3 as="h3">Multi-series trend line chart</Title3>
        <Caption1 className={styles.note}>
          Fluent LineChart with 12 px axis recipe (never use upstream Sparkline in StrictMode)
        </Caption1>
        <div className={styles.plot} ref={refA} role="img" aria-label="Two-series trend line chart comparing observed values against baseline">
          <div className={styles.chart} ref={(n) => n?.setAttribute("inert", "")} aria-hidden>
            {ready ? (
              <LineChart
                width={widthA}
                height={220}
                hideLegend
                hideTooltip
                margins={{ top: 12, right: 12, bottom: 28, left: 44 }}
                data={{
                  chartTitle: "Observed vs baseline",
                  lineChartData: [
                    {
                      legend: "Observed",
                      color: "var(--color-ink)",
                      data: [
                        { x: 1, y: 42 },
                        { x: 2, y: 46 },
                        { x: 3, y: 58 },
                        { x: 4, y: 54 },
                        { x: 5, y: 63 },
                      ],
                    },
                    {
                      legend: "Baseline",
                      color: "var(--color-line-strong)",
                      lineOptions: { strokeDasharray: "4 4" },
                      data: [
                        { x: 1, y: 44 },
                        { x: 2, y: 45 },
                        { x: 3, y: 45 },
                        { x: 4, y: 46 },
                        { x: 5, y: 46 },
                      ],
                    },
                  ],
                }}
              />
            ) : null}
          </div>
        </div>
      </Card>

      <Card className={styles.card} appearance="outline">
        <Title3 as="h3">Cumulative area chart</Title3>
        <Caption1 className={styles.note}>
          Fluent AreaChart for volume accumulation across periods
        </Caption1>
        <div className={styles.plot} ref={refB} role="img" aria-label="Area chart showing cumulative volume from period 1 to period 5">
          <div className={styles.chart} ref={(n) => n?.setAttribute("inert", "")} aria-hidden>
            {ready ? (
              <AreaChart
                width={widthB}
                height={220}
                hideLegend
                hideTooltip
                margins={{ top: 12, right: 12, bottom: 28, left: 44 }}
                data={{
                  chartTitle: "Cumulative volume",
                  lineChartData: [
                    {
                      legend: "Primary feed",
                      color: "var(--color-ink)",
                      data: [
                        { x: 1, y: 120 },
                        { x: 2, y: 250 },
                        { x: 3, y: 390 },
                        { x: 4, y: 540 },
                        { x: 5, y: 710 },
                      ],
                    },
                  ],
                }}
              />
            ) : null}
          </div>
        </div>
      </Card>
    </div>
  );
}

const meta = {
  title: "Foundations/Data visualization (Charts v9)",
  component: FluentChartsGallery,
  parameters: {
    a11y: {
      test: "error",
      context: {
        exclude: [["[data-tabster-dummy]"]],
      },
    },
  },
} satisfies Meta<typeof FluentChartsGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LinesAndAreas: Story = {
  name: "Line and area charts",
  args: { category: "lines-and-areas" },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Multi-series trend line chart")).toBeVisible();
    await waitFor(() => expect(canvasElement.querySelectorAll("svg").length).toBeGreaterThanOrEqual(2));
  },
};

export const BarComparisons: Story = {
  name: "Grouped and stacked bar charts",
  args: { category: "bars" },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Vertical bar and grouped comparison")).toBeVisible();
    await waitFor(() => expect(canvasElement.querySelectorAll("svg").length).toBeGreaterThanOrEqual(2));
  },
};

export const DonutAndGauge: Story = {
  name: "Donut and gauge charts",
  args: { category: "donut-and-gauge" },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Part-to-whole donut chart")).toBeVisible();
    await waitFor(() => expect(canvasElement.querySelectorAll("svg").length).toBeGreaterThanOrEqual(2));
  },
};
