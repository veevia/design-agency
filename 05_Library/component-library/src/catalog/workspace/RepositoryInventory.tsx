import {
  Badge,
  Input,
  Link,
  makeStyles,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  ToggleButton,
  tokens,
} from "@fluentui/react-components";
import { Search20Regular } from "@fluentui/react-icons";
import { useMemo, useState } from "react";
import inventory from "./ui-surfaces.generated.json";

type SurfaceKind = "all" | "react" | "html" | "candidate";

type InventoryRow = {
  id: string;
  kind: Exclude<SurfaceKind, "all">;
  name: string;
  path: string;
  detail: string;
};

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXL,
  },
  lead: {
    maxWidth: "82ch",
    margin: 0,
    color: "var(--color-ink-secondary)",
    lineHeight: tokens.lineHeightBase400,
  },
  summary: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(170px, 100%), 1fr))",
    gap: tokens.spacingHorizontalM,
  },
  metric: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXS,
    padding: tokens.spacingHorizontalL,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface)",
  },
  metricValue: {
    fontSize: tokens.fontSizeHero700,
    fontWeight: tokens.fontWeightSemibold,
    fontVariantNumeric: "tabular-nums",
  },
  controls: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  search: {
    minWidth: "280px",
    flex: "1 1 320px",
  },
  tableWrap: {
    maxHeight: "720px",
    overflow: "auto",
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface)",
  },
  path: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    overflowWrap: "anywhere",
  },
  note: {
    margin: 0,
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
  },
});

const rows: InventoryRow[] = [
  ...inventory.reactApps.map((app) => ({
    id: app.id,
    kind: "react" as const,
    name: app.name,
    path: app.root,
    detail: `${app.framework} · ${app.sourceFileCount} UI files · ${app.componentExports.length} exports`,
  })),
  ...inventory.htmlSurfaces.map((surface) => ({
    id: surface.id,
    kind: "html" as const,
    name: surface.title,
    path: surface.path,
    detail: `${surface.classification} · ${surface.tokenCount} tokens · ${Math.round(surface.sizeBytes / 1024)} KB`,
  })),
  ...(
    inventory.componentCandidates as Array<{
      name: string;
      occurrenceCount: number;
      appCount: number;
      occurrences: Array<{ file: string }>;
    }>
  ).map((candidate) => ({
    id: `candidate-${candidate.name}`,
    kind: "candidate" as const,
    name: candidate.name,
    path: candidate.occurrences[0]?.file ?? "",
    detail: `${candidate.occurrenceCount} occurrences in ${candidate.appCount} apps`,
  })),
].sort((left, right) => left.path.localeCompare(right.path));

export function RepositoryInventory() {
  const styles = useStyles();
  const [kind, setKind] = useState<SurfaceKind>("all");
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      rows.filter((row) => {
        if (kind !== "all" && row.kind !== kind) return false;
        if (!normalizedQuery) return true;
        return `${row.name} ${row.path} ${row.detail}`
          .toLowerCase()
          .includes(normalizedQuery);
      }),
    [kind, normalizedQuery],
  );
  const visible = filtered.slice(0, 120);

  return (
    <main className={styles.root}>
      <header>
        <h1>Repository UI inventory</h1>
        <p className={styles.lead}>
          This index comes from first-party React, Vite, Next.js, CSS and HTML
          surfaces. Vendored mirrors, installed dependencies and generated build
          trees are excluded so the catalog stays actionable.
        </p>
      </header>

      <section className={styles.summary} aria-label="Inventory summary">
        <div className={styles.metric}>
          <span className={styles.metricValue}>
            {inventory.summary.reactAppCount}
          </span>
          <span>React applications</span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricValue}>
            {inventory.summary.htmlSurfaceCount}
          </span>
          <span>HTML surfaces</span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricValue}>
            {inventory.componentCandidates.length}
          </span>
          <span>Repeated component candidates</span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricValue}>
            {inventory.summary.componentExportCount}
          </span>
          <span>Observed exports</span>
        </div>
      </section>

      <div className={styles.controls}>
        <Input
          className={styles.search}
          contentBefore={<Search20Regular aria-hidden />}
          aria-label="Search UI inventory"
          placeholder="Search name, path or classification"
          value={query}
          onChange={(_, data) => setQuery(data.value)}
        />
        {(["all", "react", "html", "candidate"] as const).map((value) => (
          <ToggleButton
            key={value}
            appearance="subtle"
            checked={kind === value}
            onClick={() => setKind(value)}
          >
            {value === "all"
              ? "All"
              : value === "react"
                ? "React apps"
                : value === "html"
                  ? "HTML"
                  : "Candidates"}
          </ToggleButton>
        ))}
      </div>

      <p className={styles.note} role="status">
        Showing {visible.length} of {filtered.length} matches.
      </p>

      <div
        className={styles.tableWrap}
        role="region"
        tabIndex={0}
        aria-label="Scrollable repository UI surface table"
      >
        <Table aria-label="Repository UI surfaces">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Kind</TableHeaderCell>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Path</TableHeaderCell>
              <TableHeaderCell>Evidence</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((row) => (
              <TableRow key={`${row.kind}-${row.id}`}>
                <TableCell>
                  <Badge
                    appearance="tint"
                    color={
                      row.kind === "react"
                        ? "brand"
                        : row.kind === "candidate"
                          ? "success"
                          : "subtle"
                    }
                  >
                    {row.kind}
                  </Badge>
                </TableCell>
                <TableCell>{row.name}</TableCell>
                <TableCell className={styles.path}>{row.path}</TableCell>
                <TableCell>{row.detail}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <p className={styles.note}>
        The inventory records paths only. It does not copy prototype data into the
        public component bundle.{" "}
        <Link
          href="https://storybook.js.org/docs/sharing/publish-storybook"
          target="_blank"
          rel="noreferrer"
        >
          Publication remains a separate approval.
        </Link>
      </p>
    </main>
  );
}
