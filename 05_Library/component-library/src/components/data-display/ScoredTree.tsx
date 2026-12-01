"use client";

import {
  Caption1,
  makeStyles,
  mergeClasses,
  Title3,
  tokens,
  Tree,
  TreeItem,
  TreeItemLayout,
} from "@fluentui/react-components";
import {
  ArrowDown16Regular,
  ArrowUp16Regular,
  Subtract16Regular,
} from "@fluentui/react-icons";
import type { ReactNode } from "react";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../feedback/DataStateView";
import { visuallyHidden } from "../../foundations/style-recipes";

export type ScoredTreeScore = {
  period: string;
  /** `null` means the item was not assessed in that period. */
  value: number | null;
};

export type ScoredTreeItem = {
  id: string;
  label: string;
  scores: ScoredTreeScore[];
  children?: ScoredTreeItem[];
  /** Short secondary line under the label, such as a method or an owner. */
  note?: ReactNode;
};

export type ScoredTreeProps = {
  /** Loading, error and empty states for the tree body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  title?: ReactNode;
  description?: ReactNode;
  items: ScoredTreeItem[];
  /** Column order, oldest first. The change compares the last two. */
  periods: string[];
  defaultOpenIds?: string[];
  ariaLabel: string;
  /** Visual header above the labels; defaults to "Category". */
  labelHeader?: string;
  formatScore?: (value: number) => string;
  /** When true (default), a rising score is a rising risk. */
  higherIsWorse?: boolean;
  /** A worsening change at least this large uses error ink instead of warning ink. */
  alertChange?: number;
};

type ChangeTone = "worse" | "alert" | "better" | "flat" | "unknown";

const levelToken = "var(--fluent-TreeItem--level, 1)";
const narrow = "@container (max-width: 480px)";

const defaultFormatScore = (value: number) => value.toFixed(1);

const useStyles = makeStyles({
  root: {
    containerType: "inline-size",
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
    minWidth: 0,
  },
  header: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
  },
  heading: {
    margin: 0,
  },
  description: {
    margin: 0,
    color: "var(--color-ink-secondary)",
  },
  region: {
    maxWidth: "100%",
    overflowX: "auto",
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface)",
    ":focus-visible": {
      outline: `${tokens.strokeWidthThick} solid var(--color-focus-ring)`,
      outlineOffset: "2px",
    },
  },
  canvas: {
    // A flex column, not a minmax(0, 1fr) grid, so min-content tracks the widest row.
    display: "flex",
    flexDirection: "column",
    minWidth: "min-content",
    paddingBlock: tokens.spacingVerticalXS,
  },
  columns: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-end",
    justifyContent: "space-between",
    columnGap: tokens.spacingHorizontalM,
    rowGap: tokens.spacingVerticalXXS,
    padding: `${tokens.spacingVerticalXS} calc(${tokens.spacingHorizontalXS} + ${tokens.spacingHorizontalXXS}) ${tokens.spacingVerticalXS} calc(24px + ${tokens.spacingHorizontalXXS})`,
    borderBottom: `${tokens.strokeWidthThin} solid var(--color-line)`,
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightBase200,
  },
  // Halve Fluent's 24px indent on narrow containers so deep rows keep their scores in view.
  branchLayout: {
    [narrow]: {
      paddingLeft: `calc((${levelToken} - 1) * ${tokens.spacingHorizontalM})`,
    },
  },
  leafLayout: {
    [narrow]: {
      paddingLeft: `calc(${levelToken} * ${tokens.spacingHorizontalM} + ${tokens.spacingHorizontalM})`,
    },
  },
  columnLabel: {
    flex: "1 1 10rem",
    minWidth: 0,
  },
  main: {
    flex: "1 1 auto",
    minWidth: 0,
  },
  row: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: tokens.spacingHorizontalM,
    rowGap: tokens.spacingVerticalXXS,
    paddingBlock: tokens.spacingVerticalXS,
    paddingRight: tokens.spacingHorizontalXS,
  },
  label: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    flex: "1 1 10rem",
    minWidth: 0,
    color: "var(--color-ink)",
    overflowWrap: "anywhere",
  },
  branchLabel: {
    fontWeight: tokens.fontWeightSemibold,
  },
  note: {
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightRegular,
    lineHeight: tokens.lineHeightBase200,
  },
  scores: {
    display: "flex",
    flex: "0 0 auto",
    alignItems: "center",
    gap: tokens.spacingHorizontalXXS,
    marginLeft: "auto",
  },
  score: {
    position: "relative",
    width: "40px",
    textAlign: "right",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  periodLabel: {
    whiteSpace: "normal",
    overflowWrap: "anywhere",
  },
  latest: {
    fontWeight: tokens.fontWeightSemibold,
  },
  missing: {
    color: "var(--color-ink-tertiary)",
  },
  change: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: tokens.spacingHorizontalXXS,
    width: "52px",
    marginLeft: tokens.spacingHorizontalXS,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  worse: {
    color: "var(--color-warning-ink)",
  },
  alert: {
    color: "var(--color-error-ink)",
  },
  better: {
    color: "var(--color-success-ink)",
  },
  flat: {
    color: "var(--color-ink-tertiary)",
  },
  unknown: {
    color: "var(--color-ink-tertiary)",
  },
  srOnly: visuallyHidden,
});

type NodeContext = Required<
  Pick<ScoredTreeProps, "periods" | "formatScore" | "higherIsWorse">
> &
  Pick<ScoredTreeProps, "alertChange">;

function scoreFor(item: ScoredTreeItem, period: string) {
  return item.scores.find((score) => score.period === period)?.value ?? null;
}

function ChangeIndicator({ item, context }: { item: ScoredTreeItem; context: NodeContext }) {
  const styles = useStyles();
  const { periods, formatScore, higherIsWorse, alertChange } = context;
  const previousPeriod = periods[periods.length - 2];
  const latestPeriod = periods[periods.length - 1];
  const previous = previousPeriod === undefined ? null : scoreFor(item, previousPeriod);
  const latest = latestPeriod === undefined ? null : scoreFor(item, latestPeriod);

  let tone: ChangeTone = "unknown";
  let text = "—";
  let spoken = "Change not available";
  let icon: ReactNode = null;

  if (previous !== null && latest !== null) {
    const delta = latest - previous;
    const magnitude = formatScore(Math.abs(delta));
    // A change that formats with no non-zero digit ("0.0", "0 pts", "0%") reads as flat.
    if (Math.abs(delta) < 1e-9 || !/[1-9]/.test(magnitude)) {
      tone = "flat";
      text = magnitude;
      spoken = `No change since ${previousPeriod}`;
      icon = <Subtract16Regular aria-hidden />;
    } else {
      const rising = delta > 0;
      const worsening = rising === higherIsWorse;
      tone = worsening
        ? alertChange !== undefined && Math.abs(delta) >= alertChange
          ? "alert"
          : "worse"
        : "better";
      text = `${rising ? "+" : "−"}${magnitude}`;
      spoken = `${rising ? "Up" : "Down"} ${magnitude} since ${previousPeriod}${
        worsening ? ", worse" : ", better"
      }`;
      icon = rising ? <ArrowUp16Regular aria-hidden /> : <ArrowDown16Regular aria-hidden />;
    }
  }

  return (
    <span className={mergeClasses(styles.change, styles[tone])}>
      {icon}
      <span aria-hidden>{text}</span>
      <span className={styles.srOnly}>{spoken}</span>
    </span>
  );
}

function ScoredTreeNode({ item, context }: { item: ScoredTreeItem; context: NodeContext }) {
  const styles = useStyles();
  const branch = Boolean(item.children && item.children.length > 0);
  const lastIndex = context.periods.length - 1;

  return (
    <TreeItem itemType={branch ? "branch" : "leaf"} value={item.id}>
      <TreeItemLayout
        className={branch ? styles.branchLayout : styles.leafLayout}
        main={{ className: styles.main }}
      >
        <div className={styles.row}>
          <div className={mergeClasses(styles.label, branch && styles.branchLabel)}>
            <span>{item.label}</span>
            {item.note ? <span className={styles.note}>{item.note}</span> : null}
          </div>
          <div className={styles.scores}>
            {context.periods.map((period, index) => {
              const value = scoreFor(item, period);
              return (
                <span
                  className={mergeClasses(
                    styles.score,
                    index === lastIndex && styles.latest,
                    value === null && styles.missing,
                  )}
                  key={period}
                >
                  {value === null ? (
                    <>
                      <span aria-hidden>—</span>
                      <span className={styles.srOnly}>{`${period}: not assessed`}</span>
                    </>
                  ) : (
                    <>
                      <span className={styles.srOnly}>{`${period}: `}</span>
                      {context.formatScore(value)}
                    </>
                  )}
                </span>
              );
            })}
            <ChangeIndicator item={item} context={context} />
          </div>
        </div>
      </TreeItemLayout>
      {branch ? (
        <Tree>
          {item.children?.map((child) => (
            <ScoredTreeNode item={child} context={context} key={child.id} />
          ))}
        </Tree>
      ) : null}
    </TreeItem>
  );
}

/**
 * Expandable scored hierarchy, for example risk category → sub-risk →
 * indicator, with one score per period and the change between the last two.
 * Scores wrap under the label on narrow screens; the deepest rows scroll
 * inside the region instead of widening the page.
 */
export function ScoredTree({
  dataState = "ready",
  dataStateDetails,
  title,
  description,
  items = [],
  periods = [],
  defaultOpenIds,
  ariaLabel,
  labelHeader = "Category",
  formatScore = defaultFormatScore,
  higherIsWorse = true,
  alertChange,
}: ScoredTreeProps) {
  const styles = useStyles();
  const status: DataViewStatus =
    dataState === "ready" && items.length === 0 ? "empty" : dataState;
  const context: NodeContext = { periods, formatScore, higherIsWorse, alertChange };
  const previousPeriod = periods[periods.length - 2];

  return (
    <div className={styles.root}>
      {title || description ? (
        <header className={styles.header}>
          {title ? (
            <Title3 as="h2" className={styles.heading}>
              {title}
            </Title3>
          ) : null}
          {description ? <Caption1 className={styles.description}>{description}</Caption1> : null}
        </header>
      ) : null}
      <DataStateView
        status={status}
        emptyTitle="No scores to show yet"
        emptyDescription="Choose another period range or record an assessment to see scored categories."
        {...dataStateDetails}
      >
        <div
          className={styles.region}
          role="region"
          aria-label={`${ariaLabel}, scroll horizontally if scores are cut off`}
          tabIndex={0}
        >
          <div className={styles.canvas}>
            <div className={styles.columns} aria-hidden>
              <span className={styles.columnLabel}>{labelHeader}</span>
              <span className={styles.scores}>
                {periods.map((period) => (
                  <span className={mergeClasses(styles.score, styles.periodLabel)} key={period}>
                    {period}
                  </span>
                ))}
                <span className={styles.change}>
                  {previousPeriod ? "Change" : null}
                </span>
              </span>
            </div>
            <Tree aria-label={ariaLabel} defaultOpenItems={defaultOpenIds}>
              {items.map((item) => (
                <ScoredTreeNode item={item} context={context} key={item.id} />
              ))}
            </Tree>
          </div>
        </div>
      </DataStateView>
    </div>
  );
}
