"use client";

import {
  Button,
  Caption1,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Input,
  makeStyles,
  mergeClasses,
  Tab,
  TabList,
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
import {
  ArrowDownload20Regular,
  ChevronLeft20Regular,
  ChevronRight20Regular,
  Dismiss20Regular,
  Search20Regular,
} from "@fluentui/react-icons";
import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { isFromNestedControl } from "../../components/data-display/rowSelection";
import { useTabsterSentinelReset } from "../../components/dialogs/useTabsterSentinelReset";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../../components/feedback/DataStateView";
import { LineageMark, type LineageKind } from "../../components/status/LineageMark";
const useStyles = makeStyles({
  surface: {
    width: "min(1240px, calc(100vw - 32px))",
    maxWidth: "1240px",
    minHeight: "min(760px, calc(100dvh - 32px))",
  },
  body: {
    minHeight: 0,
  },
  titleRow: {
    gridColumn: "1 / -1",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
  },
  subtitle: {
    color: "var(--color-ink-secondary)",
  },
  tabs: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    marginTop: tokens.spacingVerticalM,
  },
  tabGroup: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
  },
  tabList: {
    maxWidth: "100%",
    overflowX: "auto",
  },
  content: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
    minHeight: 0,
  },
  toolbar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  search: {
    flex: "1 1 320px",
    minWidth: "220px",
  },
  presets: {
    display: "flex",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalXS,
  },
  description: {
    margin: 0,
    color: "var(--color-ink-secondary)",
  },
  workspace: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 2fr) minmax(280px, 1fr)",
    gap: tokens.spacingHorizontalL,
    minHeight: 0,
    "@media (max-width: 900px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
  tableRegion: {
    maxWidth: "100%",
    overflow: "auto",
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface)",
  },
  table: {
    minWidth: "720px",
  },
  // Every head, sortable or not, in one 12 px semibold face; long column keys
  // wrap instead of being cut, such as "conductivity_warning_us_cm".
  headerCell: {
    position: "sticky",
    top: 0,
    zIndex: 1,
    background: "var(--color-surface-muted)",
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightBase200,
    overflowWrap: "anywhere",
  },
  sortButton: {
    justifyContent: "flex-start",
    width: "100%",
    minWidth: 0,
    height: "auto",
    paddingInline: 0,
    color: "inherit",
    fontSize: "inherit",
    fontWeight: "inherit",
    lineHeight: "inherit",
    textAlign: "left",
    whiteSpace: "normal",
    overflowWrap: "anywhere",
  },
  sortButtonNumeric: {
    justifyContent: "flex-end",
    textAlign: "right",
  },
  row: {
    cursor: "pointer",
  },
  selectedRow: {
    background: "var(--color-accent-soft)",
  },
  numeric: {
    textAlign: "right",
    fontVariantNumeric: "tabular-nums",
  },
  inspector: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    alignContent: "start",
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingHorizontalM,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface-muted)",
  },
  inspectorTitle: {
    margin: 0,
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
  },
  footer: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
    width: "100%",
  },
  pager: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  empty: {
    padding: tokens.spacingHorizontalXL,
    color: "var(--color-ink-tertiary)",
    textAlign: "center",
  },
});

export type TableExplorerColumn<Row> = {
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  sortValue?: (row: Row) => string | number;
  numeric?: boolean;
};

export type TableExplorerPreset<Row> = {
  id: string;
  label: string;
  predicate: (row: Row) => boolean;
};

export type TableExplorerTable<Row> = {
  id: string;
  label: string;
  group: string;
  /** Where the table's figures come from; its group label carries the lineage mark. */
  lineage?: LineageKind;
  description?: ReactNode;
  countLabel?: ReactNode;
  columns: Array<TableExplorerColumn<Row>>;
  rows: Row[];
  getRowId: (row: Row) => string;
  searchText?: (row: Row) => string;
  presets?: Array<TableExplorerPreset<Row>>;
  inspector?: (row: Row) => ReactNode;
  /** Accessible name for a row's radio; defaults to the first column's text, then the row id. */
  rowLabel?: (row: Row) => string;
  disabled?: boolean;
};

export type TableExplorerDialogProps<Row> = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  open: boolean;
  title?: ReactNode;
  subtitle?: ReactNode;
  tables: Array<TableExplorerTable<Row>>;
  activeTableId?: string;
  onActiveTableChange?: (id: string) => void;
  onOpenChange: (open: boolean) => void;
  onExport?: (table: TableExplorerTable<Row>, rows: Row[]) => void;
  filters?: ReactNode;
  pageSize?: number;
};

type SortState = { columnId: string; direction: "asc" | "desc" } | null;

export function TableExplorerDialog<Row>({
  dataState = "ready",
  dataStateDetails,
  open,
  title = "Table explorer",
  subtitle,
  tables,
  activeTableId,
  onActiveTableChange,
  onOpenChange,
  onExport,
  filters,
  pageSize = 20,
}: TableExplorerDialogProps<Row>) {
  const styles = useStyles();
  useTabsterSentinelReset(open);
  const [localTableId, setLocalTableId] = useState(
    tables.find((table) => !table.disabled)?.id ?? tables[0]?.id ?? "",
  );
  const [query, setQuery] = useState("");
  const [presetId, setPresetId] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedRowId, setSelectedRowId] = useState("");
  const selectionName = useId("table-explorer-selection-");
  const [sort, setSort] = useState<SortState>(null);
  const currentId = activeTableId ?? localTableId;
  const activeTable =
    tables.find((table) => table.id === currentId && !table.disabled) ??
    tables.find((table) => !table.disabled) ??
    tables[0];

  useEffect(() => {
    setQuery("");
    setPresetId("all");
    setPage(1);
    setSelectedRowId("");
    setSort(null);
  }, [activeTable?.id]);

  const filteredRows = useMemo(() => {
    if (!activeTable) return [];
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const preset = activeTable.presets?.find((item) => item.id === presetId);
    let rows = activeTable.rows.filter(
      (row) =>
        (!preset || preset.predicate(row)) &&
        (!normalizedQuery ||
          !activeTable.searchText ||
          activeTable.searchText?.(row).toLocaleLowerCase().includes(normalizedQuery)),
    );
    if (sort) {
      const column = activeTable.columns.find((item) => item.id === sort.columnId);
      if (column?.sortValue) {
        rows = [...rows].sort((left, right) => {
          const a = column.sortValue?.(left);
          const b = column.sortValue?.(right);
          if (a === b) return 0;
          if (typeof a === "number" && typeof b === "number") {
            return sort.direction === "asc" ? a - b : b - a;
          }
          return sort.direction === "asc"
            ? String(a).localeCompare(String(b))
            : String(b).localeCompare(String(a));
        });
      }
    }
    return rows;
  }, [activeTable, presetId, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = filteredRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
  const selectedRow =
    pageRows.find(
      (row) => activeTable?.getRowId(row) === selectedRowId,
    ) ??
    filteredRows.find(
      (row) => activeTable?.getRowId(row) === selectedRowId,
    ) ??
    pageRows[0];
  const selectedRowKey = selectedRow
    ? activeTable?.getRowId(selectedRow)
    : "";
  const labelFor = (row: Row) => {
    if (activeTable?.rowLabel) return activeTable.rowLabel(row);
    const first = activeTable?.columns[0]?.cell(row);
    if (typeof first === "string" || typeof first === "number") return String(first);
    return activeTable?.getRowId(row) ?? "row";
  };
  const groupedTables = activeTable
    ? [...new Set(tables.map((table) => table.group))].map((group) => ({
        group,
        tables: tables.filter((table) => table.group === group),
      }))
    : [];

  function selectTable(id: string) {
    setLocalTableId(id);
    onActiveTableChange?.(id);
  }

  function toggleSort(columnId: string) {
    setSort((current) =>
      current?.columnId === columnId
        ? {
            columnId,
            direction: current.direction === "asc" ? "desc" : "asc",
          }
        : { columnId, direction: "asc" },
    );
    setPage(1);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(_, data) => onOpenChange(data.open)}
      modalType="modal"
    >
      <DialogSurface className={styles.surface}>
        <DialogBody className={styles.body}>
          <div className={styles.titleRow}>
            <div>
              <DialogTitle>{title}</DialogTitle>
              {subtitle ? (
                <Caption1 as="p" className={styles.subtitle}>
                  {subtitle}
                </Caption1>
              ) : null}
            </div>
            <Button
              appearance="transparent"
              aria-label="Close table explorer"
              icon={<Dismiss20Regular />}
              onClick={() => onOpenChange(false)}
            />
          </div>

          <DialogContent>
            <div className={styles.tabs}>
              {groupedTables.map((group) => (
                <div className={styles.tabGroup} key={group.group}>
                  <Caption1>
                    {group.tables[0]?.lineage ? (
                      <LineageMark kind={group.tables[0].lineage}>{group.group}</LineageMark>
                    ) : (
                      group.group
                    )}
                  </Caption1>
                  <TabList
                    className={styles.tabList}
                    selectedValue={activeTable?.id}
                    aria-label={`${group.group} tables`}
                    onTabSelect={(_, data) => selectTable(String(data.value))}
                  >
                    {group.tables.map((table) => (
                      <Tab disabled={table.disabled} key={table.id} value={table.id}>
                        {table.label}
                        {table.countLabel ? ` · ${String(table.countLabel)}` : ""}
                      </Tab>
                    ))}
                  </TabList>
                </div>
              ))}
            </div>

            {activeTable ? (
              <div className={styles.content}>
                {activeTable.description ? (
                  <p className={styles.description}>{activeTable.description}</p>
                ) : null}
                <div className={styles.toolbar}>
                  <Input
                    className={styles.search}
                    contentBefore={<Search20Regular aria-hidden />}
                    aria-label={`Search ${activeTable.label}`}
                    placeholder="Search rows"
                    value={query}
                    onChange={(_, data) => {
                      setQuery(data.value);
                      setPage(1);
                    }}
                  />
                  {filters}
                  <div className={styles.presets} role="group" aria-label="Quick row slices">
                    <Button
                      appearance={presetId === "all" ? "primary" : "secondary"}
                      size="small"
                      onClick={() => {
                        setPresetId("all");
                        setPage(1);
                      }}
                    >
                      All rows
                    </Button>
                    {activeTable.presets?.map((preset) => (
                      <Button
                        appearance={presetId === preset.id ? "primary" : "secondary"}
                        key={preset.id}
                        size="small"
                        onClick={() => {
                          setPresetId(preset.id);
                          setPage(1);
                        }}
                      >
                        {preset.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <DataStateView status={dataState} {...dataStateDetails}>
                  <div className={styles.workspace}>
                    <div
                      className={styles.tableRegion}
                      role="region"
                      aria-label={`${activeTable.label} rows`}
                      tabIndex={0}
                    >
                      <Table className={styles.table} aria-label={activeTable.label}>
                        <TableHeader>
                          <TableRow>
                            <TableSelectionCell type="radio" invisible />
                            {activeTable.columns.map((column) => (
                              <TableHeaderCell
                                className={mergeClasses(
                                  styles.headerCell,
                                  column.numeric && styles.numeric,
                                )}
                                key={column.id}
                              >
                                {column.sortValue ? (
                                  <Button
                                    className={mergeClasses(styles.sortButton, column.numeric && styles.sortButtonNumeric)}
                                    appearance="transparent"
                                    size="small"
                                    onClick={() => toggleSort(column.id)}
                                  >
                                    {column.header}
                                  </Button>
                                ) : (
                                  column.header
                                )}
                              </TableHeaderCell>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {pageRows.length > 0 ? (
                            pageRows.map((row) => {
                              const id = activeTable.getRowId(row);
                              const selected = id === selectedRowKey;
                              return (
                                <TableRow
                                  className={mergeClasses(
                                    styles.row,
                                    selected && styles.selectedRow,
                                  )}
                                  key={id}
                                  onClick={(event) => {
                                    if (!isFromNestedControl(event)) setSelectedRowId(id);
                                  }}
                                >
                                  <TableSelectionCell
                                    type="radio"
                                    checked={selected}
                                    radioIndicator={{
                                      "aria-label": `Select ${labelFor(row)}`,
                                      input: { name: selectionName },
                                      onChange: () => setSelectedRowId(id),
                                    }}
                                  />
                                  {activeTable.columns.map((column) => (
                                    <TableCell
                                      className={column.numeric ? styles.numeric : undefined}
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
                                colSpan={activeTable.columns.length + 1}
                              >
                                No rows match this view.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                    <section className={styles.inspector} aria-label="Selected row details">
                      <h3 className={styles.inspectorTitle}>
                        {selectedRow ? "Selected row" : "Choose a row"}
                      </h3>
                      {selectedRow && activeTable.inspector
                        ? activeTable.inspector(selectedRow)
                        : (
                          <Caption1>
                            Select a row to inspect its source fields and related records.
                          </Caption1>
                        )}
                    </section>
                  </div>
                </DataStateView>
              </div>
            ) : null}
          </DialogContent>

          <DialogActions>
            <div className={styles.footer}>
              <div className={styles.pager} role="group" aria-label="Table pagination">
                <Button
                  aria-label="Previous page"
                  icon={<ChevronLeft20Regular />}
                  disabled={safePage <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                />
                <Caption1>
                  Page {safePage} of {pageCount} · {filteredRows.length} rows
                </Caption1>
                <Button
                  aria-label="Next page"
                  icon={<ChevronRight20Regular />}
                  disabled={safePage >= pageCount}
                  onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                />
              </div>
              <div className={styles.pager}>
                {onExport && activeTable ? (
                  <Button
                    appearance="secondary"
                    icon={<ArrowDownload20Regular />}
                    onClick={() => onExport(activeTable, filteredRows)}
                  >
                    Export
                  </Button>
                ) : null}
                <Button appearance="primary" onClick={() => onOpenChange(false)}>
                  Close
                </Button>
              </div>
            </div>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
