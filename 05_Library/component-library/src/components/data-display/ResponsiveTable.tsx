"use client";

import {
  makeStyles,
  mergeClasses,
  Radio,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  TableSelectionCell,
  tokens,
  useId,
} from "@fluentui/react-components";
import { useMemo, useState, type MouseEvent, type ReactNode } from "react";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../feedback/DataStateView";
import { isFromNestedControl } from "./rowSelection";

const useStyles = makeStyles({
  region: {
    maxWidth: "100%",
    overflowX: "auto",
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface)",
  },
  headerCell: {
    position: "sticky",
    top: 0,
    zIndex: 1,
    background: "var(--color-surface-muted)",
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
  },
  rowCell: {
    paddingBlock: tokens.spacingVerticalM,
  },
  compactCell: {
    paddingBlock: tokens.spacingVerticalXS,
  },
  selectableRow: {
    cursor: "pointer",
  },
  selectedRow: {
    background: "var(--color-surface-sunken)",
    boxShadow: `inset 3px 0 0 var(--color-ink)`,
  },
  numeric: {
    textAlign: "right",
    fontVariantNumeric: "tabular-nums",
  },
  empty: {
    padding: tokens.spacingHorizontalXL,
    color: "var(--color-ink-tertiary)",
    textAlign: "center",
  },
  tableView: {},
  autoTable: {
    "@media (max-width: 599px)": {
      display: "none",
    },
  },
  autoCards: {
    display: "none",
    "@media (max-width: 599px)": {
      display: "grid",
    },
  },
  cards: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  card: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusLarge,
    background: "var(--color-surface)",
  },
  cardTitle: {
    margin: 0,
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    overflowWrap: "anywhere",
  },
  cardRadio: {
    display: "flex",
    marginInlineStart: `calc(-1 * ${tokens.spacingHorizontalS})`,
    // Fluent greys an unchecked radio's label; a card title keeps the heading ink.
    "--colorNeutralForeground1": "currentColor",
    "--colorNeutralForeground2": "currentColor",
    "--colorNeutralForeground3": "currentColor",
  },
  cardRadioLabel: {
    paddingBlock: 0,
    color: "inherit",
    fontSize: "inherit",
    fontWeight: "inherit",
    lineHeight: "inherit",
  },
  cardFields: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 2fr) minmax(0, 3fr)",
    gap: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalM}`,
    margin: 0,
  },
  cardTerm: {
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
  },
  cardValue: {
    margin: 0,
    minWidth: 0,
    overflowWrap: "anywhere",
  },
});

export type ResponsiveTableColumn<Row> = {
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  numeric?: boolean;
  /** Makes the column sortable; return the value to compare. */
  sortValue?: (row: Row) => string | number | null | undefined;
  /** Leave out of the card layout, for example a duplicate title column. */
  hideInCards?: boolean;
};

export type ResponsiveTableSort = {
  columnId: string;
  direction: "ascending" | "descending";
};

export type ResponsiveTableProps<Row> = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  label: string;
  columns: Array<ResponsiveTableColumn<Row>>;
  rows: Row[];
  getRowId: (row: Row) => string;
  empty?: ReactNode;
  /** Controlled sort. Omit to let the table manage sort from `defaultSort`. */
  sort?: ResponsiveTableSort | null;
  defaultSort?: ResponsiveTableSort | null;
  onSortChange?: (sort: ResponsiveTableSort) => void;
  /**
   * Makes rows single-selectable. Each row gets a radio in one group (Tab to
   * the group, arrow keys to move); clicking elsewhere in the row also selects
   * it unless the click lands on a nested control.
   */
  onRowSelect?: (row: Row) => void;
  selectedRowId?: string;
  /** Accessible name for a row's radio; defaults to the first column's text, then the row id. */
  rowLabel?: (row: Row) => string;
  /** `auto` switches to cards below 600 px; `table` keeps horizontal scroll. */
  layout?: "table" | "cards" | "auto";
  /** Card heading; defaults to the first column's cell. */
  cardTitle?: (row: Row) => ReactNode;
  density?: "comfortable" | "compact";
  /** Minimum table width before horizontal scrolling starts. */
  minWidth?: number;
};

function compareValues(
  left: string | number | null | undefined,
  right: string | number | null | undefined,
) {
  const leftMissing = left === null || left === undefined || left === "";
  const rightMissing = right === null || right === undefined || right === "";
  if (leftMissing || rightMissing) return leftMissing === rightMissing ? 0 : leftMissing ? 1 : -1;
  if (typeof left === "number" && typeof right === "number") return left - right;
  return String(left).localeCompare(String(right), undefined, { numeric: true });
}

export function ResponsiveTable<Row>({
  dataState = "ready",
  dataStateDetails,
  label,
  columns,
  rows,
  getRowId,
  empty = "No records in this view.",
  sort,
  defaultSort = null,
  onSortChange,
  onRowSelect,
  selectedRowId,
  rowLabel,
  layout = "table",
  cardTitle,
  density = "comfortable",
  minWidth = 720,
}: ResponsiveTableProps<Row>) {
  const styles = useStyles();
  const [localSort, setLocalSort] = useState<ResponsiveTableSort | null>(defaultSort);
  const selectionName = useId("responsive-table-selection-");
  const activeSort = sort === undefined ? localSort : sort;
  const sortable = columns.some((column) => column.sortValue);

  const sortedRows = useMemo(() => {
    const column = columns.find((candidate) => candidate.id === activeSort?.columnId);
    if (!activeSort || !column?.sortValue) return rows;
    const factor = activeSort.direction === "ascending" ? 1 : -1;
    return rows
      .map((row, index) => ({ row, index }))
      .sort((left, right) => {
        const result = compareValues(column.sortValue?.(left.row), column.sortValue?.(right.row));
        return result === 0 ? left.index - right.index : result * factor;
      })
      .map(({ row }) => row);
  }, [activeSort, columns, rows]);

  if (dataState !== "ready") {
    return <DataStateView status={dataState} {...dataStateDetails} />;
  }

  const toggleSort = (columnId: string) => {
    const next: ResponsiveTableSort = {
      columnId,
      direction:
        activeSort?.columnId === columnId && activeSort.direction === "ascending"
          ? "descending"
          : "ascending",
    };
    if (sort === undefined) setLocalSort(next);
    onSortChange?.(next);
  };

  const labelFor = (row: Row) => {
    if (rowLabel) return rowLabel(row);
    const first = columns[0]?.cell(row);
    return typeof first === "string" || typeof first === "number" ? String(first) : getRowId(row);
  };

  const selectFromPointer = (event: MouseEvent<HTMLElement>, row: Row) => {
    if (!isFromNestedControl(event)) onRowSelect?.(row);
  };

  const cellClass = density === "compact" ? styles.compactCell : styles.rowCell;

  const table = (
    <div
      className={mergeClasses(styles.region, layout === "auto" && styles.autoTable)}
      role="region"
      aria-label={`${label} table, scroll horizontally for more columns`}
      tabIndex={0}
    >
      <Table
        aria-label={label}
        sortable={sortable}
        size={density === "compact" ? "small" : "medium"}
        style={{ minWidth: `${minWidth}px` }}
      >
        <TableHeader>
          <TableRow>
            {onRowSelect ? <TableSelectionCell type="radio" invisible /> : null}
            {columns.map((column) => (
              <TableHeaderCell
                className={mergeClasses(styles.headerCell, column.numeric && styles.numeric)}
                key={column.id}
                sortable={Boolean(column.sortValue)}
                sortDirection={
                  activeSort?.columnId === column.id ? activeSort.direction : undefined
                }
                onClick={column.sortValue ? () => toggleSort(column.id) : undefined}
              >
                {column.header}
              </TableHeaderCell>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedRows.length > 0 ? (
            sortedRows.map((row) => {
              const id = getRowId(row);
              const selected = selectedRowId === id;
              return (
                <TableRow
                  className={mergeClasses(
                    onRowSelect && styles.selectableRow,
                    selected && styles.selectedRow,
                  )}
                  key={id}
                  onClick={onRowSelect ? (event) => selectFromPointer(event, row) : undefined}
                >
                  {onRowSelect ? (
                    <TableSelectionCell
                      type="radio"
                      checked={selected}
                      radioIndicator={{
                        "aria-label": `Select ${labelFor(row)}`,
                        input: { name: `${selectionName}-table` },
                        onChange: () => onRowSelect(row),
                      }}
                    />
                  ) : null}
                  {columns.map((column) => (
                    <TableCell
                      className={mergeClasses(cellClass, column.numeric && styles.numeric)}
                      key={column.id}
                    >
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell
                className={styles.empty}
                colSpan={columns.length + (onRowSelect ? 1 : 0)}
              >
                {empty}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );

  if (layout === "table") return table;

  const [titleColumn, ...detailColumns] = columns;
  const cards = (
    <ul
      className={mergeClasses(styles.cards, layout === "auto" && styles.autoCards)}
      aria-label={label}
    >
      {sortedRows.length > 0 ? (
        sortedRows.map((row) => {
          const id = getRowId(row);
          const selected = selectedRowId === id;
          const title = cardTitle ? cardTitle(row) : titleColumn?.cell(row);
          return (
            <li
              className={mergeClasses(
                styles.card,
                onRowSelect && styles.selectableRow,
                selected && styles.selectedRow,
              )}
              key={id}
              onClick={onRowSelect ? (event) => selectFromPointer(event, row) : undefined}
            >
              <h3 className={styles.cardTitle}>
                {onRowSelect ? (
                  <Radio
                    className={styles.cardRadio}
                    checked={selected}
                    input={{ name: `${selectionName}-cards` }}
                    label={{ children: title, className: styles.cardRadioLabel }}
                    onChange={() => onRowSelect(row)}
                  />
                ) : (
                  title
                )}
              </h3>
              <dl className={styles.cardFields}>
                {(cardTitle ? columns : detailColumns)
                  .filter((column) => !column.hideInCards)
                  .map((column) => (
                    <div key={column.id} style={{ display: "contents" }}>
                      <dt className={styles.cardTerm}>{column.header}</dt>
                      <dd className={styles.cardValue}>{column.cell(row)}</dd>
                    </div>
                  ))}
              </dl>
            </li>
          );
        })
      ) : (
        <li className={styles.empty}>{empty}</li>
      )}
    </ul>
  );

  if (layout === "cards") return cards;
  return (
    <>
      {table}
      {cards}
    </>
  );
}
