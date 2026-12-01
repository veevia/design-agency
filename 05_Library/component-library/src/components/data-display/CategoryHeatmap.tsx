"use client";

import {
  Caption1,
  makeStyles,
  mergeClasses,
  Title3,
  tokens,
} from "@fluentui/react-components";
import type { ReactNode } from "react";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../feedback/DataStateView";
import { severityStatus } from "../status/statusVocabulary";
import { visuallyHidden } from "../../foundations/style-recipes";

export type CategoryHeatmapLevel = "none" | "low" | "moderate" | "high" | "critical";

export type CategoryHeatmapColumn = {
  id: string;
  label: string;
};

export type CategoryHeatmapRow = {
  id: string;
  label: string;
  /** Secondary line under the row label, such as an owner or a total. */
  meta?: ReactNode;
};

export type CategoryHeatmapCell = {
  level: CategoryHeatmapLevel;
  count?: number;
  /** Replaces the level name in the cell and in its accessible name. */
  label?: string;
};

export type CategoryHeatmapSelection = {
  rowId: string;
  columnId: string;
};

export type CategoryHeatmapProps = {
  /** Loading, error and empty states for the grid body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  title?: ReactNode;
  description?: ReactNode;
  /** Header for the row-label column, for example "Topic". */
  rowHeader: string;
  columns: CategoryHeatmapColumn[];
  rows: CategoryHeatmapRow[];
  /** Cells keyed by row id, then column id. A missing cell reads as "none". */
  cells: Record<string, Record<string, CategoryHeatmapCell | undefined> | undefined>;
  selected?: CategoryHeatmapSelection;
  /** Makes every cell a button. */
  onSelect?: (rowId: string, columnId: string) => void;
  legend?: boolean;
  ariaLabel: string;
  /** Noun used after a count in accessible names; defaults to item/items. */
  formatCount?: (count: number) => string;
};

/** Ordered from no signal to the most severe, so the legend reads as a ramp. */
export const categoryHeatmapLevels: CategoryHeatmapLevel[] = [
  "none",
  "low",
  "moderate",
  "high",
  "critical",
];

export const categoryHeatmapLevelLabels: Record<CategoryHeatmapLevel, string> = {
  none: "No findings",
  low: severityStatus.low.label,
  moderate: severityStatus.moderate.label,
  high: severityStatus.high.label,
  critical: severityStatus.critical.label,
};

const shortLabels: Record<CategoryHeatmapLevel, string> = {
  none: "None",
  low: "Low",
  moderate: "Moderate",
  high: "High",
  critical: "Critical",
};

const defaultFormatCount = (count: number) => `${count} ${count === 1 ? "item" : "items"}`;

const useStyles = makeStyles({
  root: {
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
    width: "fit-content",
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
  table: {
    borderCollapse: "separate",
    borderSpacing: tokens.spacingHorizontalXXS,
    padding: tokens.spacingHorizontalXS,
  },
  corner: {
    position: "sticky",
    left: 0,
    zIndex: 1,
    background: "var(--color-surface)",
    textAlign: "left",
  },
  columnHeader: {
    minWidth: "88px",
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalXS}`,
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightBase200,
    textAlign: "center",
    verticalAlign: "bottom",
  },
  headerText: {
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
  },
  rowHeader: {
    position: "sticky",
    left: 0,
    zIndex: 1,
    minWidth: "128px",
    maxWidth: "220px",
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
    background: "var(--color-surface)",
    // Covers the border-spacing gap so scrolled cells do not peek past the sticky column.
    boxShadow: `${tokens.spacingHorizontalXXS} 0 0 var(--color-surface)`,
    textAlign: "left",
    fontWeight: tokens.fontWeightSemibold,
    overflowWrap: "anywhere",
  },
  rowMeta: {
    display: "block",
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightRegular,
    lineHeight: tokens.lineHeightBase200,
  },
  dataCell: {
    padding: 0,
  },
  cell: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minWidth: "72px",
    minHeight: "48px",
    margin: 0,
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalXS}`,
    border: `${tokens.strokeWidthThin} solid transparent`,
    borderRadius: tokens.borderRadiusMedium,
    fontFamily: "inherit",
    textAlign: "center",
  },
  button: {
    cursor: "pointer",
    ":hover": {
      filter: "brightness(0.96)",
    },
    ":focus-visible": {
      outline: `${tokens.strokeWidthThick} solid var(--color-focus-ring)`,
      outlineOffset: "2px",
    },
  },
  selected: {
    boxShadow: "inset 0 0 0 2px var(--color-ink), inset 0 0 0 4px var(--color-surface)",
  },
  visual: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  count: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightBase300,
    fontVariantNumeric: "tabular-nums",
  },
  levelText: {
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase100,
  },
  none: {
    color: "var(--color-ink-tertiary)",
    background: "var(--color-surface)",
    border: `${tokens.strokeWidthThin} dashed var(--color-line-control)`,
  },
  low: {
    color: "var(--color-ink)",
    background: "var(--color-surface-sunken)",
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
  },
  moderate: {
    color: "var(--color-warning-ink)",
    background: "var(--color-warning-soft)",
    border: `${tokens.strokeWidthThin} solid var(--color-warning)`,
  },
  high: {
    color: "var(--color-error-ink)",
    background: "var(--color-error-soft)",
    border: `${tokens.strokeWidthThick} solid var(--color-error)`,
  },
  critical: {
    color: "var(--color-surface)",
    background: "var(--color-error)",
    border: `${tokens.strokeWidthThick} solid var(--color-error)`,
  },
  legend: {
    display: "flex",
    flexWrap: "wrap",
    gap: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalM}`,
    margin: 0,
    padding: 0,
    listStyle: "none",
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
  },
  legendItem: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  swatch: {
    display: "inline-block",
    flexShrink: 0,
    width: "16px",
    height: "16px",
    padding: 0,
    borderRadius: tokens.borderRadiusSmall,
  },
  srOnly: visuallyHidden,
});

/**
 * Two-axis categorical heatmap, for example topic × region. A real table with
 * row and column headers inside a focusable horizontal scroller, so it never
 * widens the page. Intensity steps from a dashed empty cell through soft tones
 * to a solid critical fill, and every cell also prints its level in text.
 */
export function CategoryHeatmap({
  dataState = "ready",
  dataStateDetails,
  title,
  description,
  rowHeader,
  columns,
  rows,
  cells,
  selected,
  onSelect,
  legend = true,
  ariaLabel,
  formatCount = defaultFormatCount,
}: CategoryHeatmapProps) {
  const styles = useStyles();
  const status: DataViewStatus =
    dataState === "ready" && (rows.length === 0 || columns.length === 0) ? "empty" : dataState;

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
        emptyTitle="Nothing to compare yet"
        emptyDescription="Widen the date range or add a category to see where findings cluster."
        {...dataStateDetails}
      >
        <div
          className={styles.region}
          role="region"
          aria-label={`${ariaLabel}, scroll horizontally for more columns`}
          tabIndex={0}
        >
          <table className={styles.table} aria-label={ariaLabel}>
            <thead>
              <tr>
                <th className={mergeClasses(styles.corner, styles.rowHeader)} scope="col">
                  <span className={styles.headerText}>{rowHeader}</span>
                </th>
                {columns.map((column) => (
                  <th className={styles.columnHeader} key={column.id} scope="col">
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th className={styles.rowHeader} scope="row">
                    {row.label}
                    {row.meta ? <span className={styles.rowMeta}>{row.meta}</span> : null}
                  </th>
                  {columns.map((column) => {
                    const cell = cells[row.id]?.[column.id] ?? { level: "none" as const };
                    const levelText = cell.label ?? categoryHeatmapLevelLabels[cell.level];
                    const countText =
                      cell.count === undefined ? "" : `, ${formatCount(cell.count)}`;
                    const isSelected =
                      selected?.rowId === row.id && selected.columnId === column.id;
                    const spoken = `${levelText}${countText}`;
                    const visual = (
                      <span className={styles.visual} aria-hidden>
                        {cell.count === undefined ? null : (
                          <span className={styles.count}>{cell.count}</span>
                        )}
                        <span className={styles.levelText}>
                          {cell.label ?? shortLabels[cell.level]}
                        </span>
                      </span>
                    );
                    const className = mergeClasses(
                      styles.cell,
                      styles[cell.level],
                      onSelect && styles.button,
                      isSelected && styles.selected,
                    );

                    return (
                      <td className={styles.dataCell} key={column.id}>
                        {/* The name comes from content, not aria-label, so the visible count and level stay within it. */}
                        {onSelect ? (
                          <button
                            type="button"
                            className={className}
                            aria-pressed={isSelected}
                            onClick={() => onSelect(row.id, column.id)}
                          >
                            <span className={styles.srOnly}>
                              {`${row.label}, ${column.label}: ${spoken}`}
                            </span>
                            {visual}
                          </button>
                        ) : (
                          <span className={className}>
                            <span className={styles.srOnly}>{spoken}</span>
                            {visual}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {legend ? (
          <ul className={styles.legend} aria-label={`${ariaLabel} legend`}>
            {categoryHeatmapLevels.map((level) => (
              <li className={styles.legendItem} key={level}>
                <span className={mergeClasses(styles.swatch, styles[level])} aria-hidden />
                {categoryHeatmapLevelLabels[level]}
              </li>
            ))}
          </ul>
        ) : null}
      </DataStateView>
    </div>
  );
}
