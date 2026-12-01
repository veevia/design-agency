"use client";

import type { ChartProps } from "@fluentui/react-charts";
import { LineChart } from "@fluentui/react-charts";
import {
  Button,
  Card,
  Caption1,
  makeStyles,
  mergeClasses,
  tokens,
  Title2,
} from "@fluentui/react-components";
import {
  ArrowRight16Regular,
  ArrowTrending16Regular,
  ArrowTrendingDown16Regular,
} from "@fluentui/react-icons";
import {
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../feedback/DataStateView";

export type MetricAccent =
  | "neutral"
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info";

const useStyles = makeStyles({
  note: {
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
  },
  open: {
    justifySelf: "start",
    minWidth: 0,
    paddingInline: 0,
  },
  card: {
    display: "flex",
    minHeight: "132px",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingHorizontalL,
    border: `${tokens.strokeWidthThin} solid var(--color-line-control)`,
    borderRadius: tokens.borderRadiusMedium,
    boxShadow: "none",
    background: "var(--color-surface)",
  },
  neutral: {
    borderTopColor: "var(--color-line-control)",
  },
  brand: {
    borderTop: `2px solid var(--color-primary)`,
  },
  success: {
    borderTop: `2px solid var(--color-success)`,
  },
  warning: {
    borderTop: `2px solid var(--color-warning)`,
  },
  danger: {
    borderTop: `2px solid var(--color-error)`,
  },
  info: {
    borderTop: `2px solid var(--color-accent)`,
  },
  label: {
    color: "var(--color-ink-secondary)",
    fontWeight: tokens.fontWeightSemibold,
    overflowWrap: "anywhere",
  },
  row: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
    minWidth: 0,
  },
  value: {
    color: "var(--color-ink)",
    fontVariantNumeric: "tabular-nums",
  },
  unit: {
    marginLeft: tokens.spacingHorizontalXXS,
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase500,
  },
  delta: {
    display: "inline-flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalXS,
    fontVariantNumeric: "tabular-nums",
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
  },
  deltaCaption: {
    color: "var(--color-ink-tertiary)",
    fontWeight: tokens.fontWeightRegular,
  },
  trend: {
    display: "inline-flex",
    width: "64px",
    height: "28px",
    flex: "0 0 auto",
  },
});

const subscribeToClient = () => () => {};

function useChartsReady() {
  return useSyncExternalStore(subscribeToClient, () => true, () => false);
}

function CompactTrend({ points, color, label }: { points: number[]; color: string; label: string }) {
  const ready = useChartsReady();
  // Hooks run before any early return so the hook count never depends on data.
  const styles = useStyles();
  if (points.length === 0) return null;
  const minimum = Math.min(...points);
  const maximum = Math.max(...points);
  const max = maximum === minimum ? minimum + 1 : maximum;
  const data: ChartProps = {
    chartTitle: label,
    lineChartData: [
      {
        legend: label,
        color,
        data: points.map((y, x) => ({ x, y })),
      },
    ],
  };

  return (
    <span
      className={styles.trend}
      ref={(node) => {
        node?.setAttribute("inert", "");
      }}
      aria-hidden
    >
      {ready ? (
        <LineChart
          width={64}
          height={28}
          data={data}
          hideLegend
          hideTooltip
          strokeWidth={1.5}
          yMinValue={minimum}
          yMaxValue={max}
          margins={{ top: 2, right: 1, bottom: 0, left: 1 }}
        />
      ) : null}
    </span>
  );
}

export type MetricCardProps = {
  /** Supporting line under the value, e.g. "3 plants above target". */
  note?: ReactNode;
  /** Makes the KPI a doorway to the records behind it. */
  onOpen?: () => void;
  openLabel?: string;
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  label: string;
  value: ReactNode;
  unit?: ReactNode;
  deltaPct?: number;
  deltaLabel?: string;
  deltaTone?: "success" | "warning" | "danger";
  sparkline?: number[];
  accent?: MetricAccent;
  trend?: ReactNode;
};

export function MetricCard({
  dataState = "ready",
  dataStateDetails,
  label,
  value,
  unit,
  deltaPct,
  deltaLabel = "vs prior period",
  deltaTone,
  sparkline,
  accent = "neutral",
  trend,
  note,
  onOpen,
  openLabel = "Open details",
}: MetricCardProps) {
  const styles = useStyles();
  const tone =
    deltaTone ?? (deltaPct !== undefined && deltaPct >= 0 ? "success" : "danger");
  const toneMarkColor =
    tone === "success"
      ? "var(--color-success)"
      : tone === "warning"
        ? "var(--color-warning)"
        : "var(--color-error)";
  const toneInkColor =
    tone === "success"
      ? "var(--color-success-ink)"
      : tone === "warning"
        ? "var(--color-warning-ink)"
        : "var(--color-error-ink)";
  const TrendIcon =
    deltaPct !== undefined && deltaPct >= 0
      ? ArrowTrending16Regular
      : ArrowTrendingDown16Regular;

  return (
    <Card className={mergeClasses(styles.card, styles[accent])} appearance="filled">
      <Caption1 className={styles.label}>{label}</Caption1>
      <DataStateView status={dataState} variant="inline" {...dataStateDetails}>
        <div className={styles.row}>
          <Title2 className={styles.value} as="span">
            {value}
            {unit ? <span className={styles.unit}>{unit}</span> : null}
          </Title2>
          {trend ??
            (sparkline ? (
              <CompactTrend
                points={sparkline}
                color={toneMarkColor}
                label={`${label} trend`}
              />
            ) : null)}
        </div>
        {deltaPct !== undefined ? (
          <span className={styles.delta} style={{ color: toneInkColor }}>
            <TrendIcon />
            <span>
              {deltaPct >= 0 ? "+" : ""}
              {deltaPct}%
            </span>
            <span className={styles.deltaCaption}>{deltaLabel}</span>
          </span>
        ) : null}
        {note ? <span className={styles.note}>{note}</span> : null}
      </DataStateView>
      {onOpen ? (
        <Button
          className={styles.open}
          appearance="transparent"
          size="small"
          icon={<ArrowRight16Regular />}
          iconPosition="after"
          onClick={onOpen}
          aria-label={`${openLabel}: ${label}`}
        >
          {openLabel}
        </Button>
      ) : null}
    </Card>
  );
}
