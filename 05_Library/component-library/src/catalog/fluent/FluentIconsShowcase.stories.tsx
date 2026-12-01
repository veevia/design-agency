"use client";

import {
  Button,
  Card,
  Caption1,
  Input,
  makeStyles,
  tokens,
  Title3,
} from "@fluentui/react-components";
import {
  Add20Filled,
  Add20Regular,
  Alert20Filled,
  Alert20Regular,
  ArrowDownload20Filled,
  ArrowDownload20Regular,
  CheckmarkCircle20Filled,
  CheckmarkCircle20Regular,
  DataBarVertical20Filled,
  DataBarVertical20Regular,
  DataTrending20Filled,
  DataTrending20Regular,
  Dismiss20Filled,
  Dismiss20Regular,
  Document20Filled,
  Document20Regular,
  Edit20Filled,
  Edit20Regular,
  ErrorCircle20Filled,
  ErrorCircle20Regular,
  Filter20Filled,
  Filter20Regular,
  Folder20Filled,
  Folder20Regular,
  Globe20Filled,
  Globe20Regular,
  Home20Filled,
  Home20Regular,
  Info20Filled,
  Info20Regular,
  Navigation20Filled,
  Navigation20Regular,
  People20Filled,
  People20Regular,
  Search20Filled,
  Search20Regular,
  Settings20Filled,
  Settings20Regular,
  Share20Filled,
  Share20Regular,
  Sparkle20Filled,
  Sparkle20Regular,
  Warning20Filled,
  Warning20Regular,
} from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMemo, useState, type ComponentType } from "react";
import { expect } from "storybook/test";

type IconPair = {
  name: string;
  usage: string;
  group: "Navigation" | "Actions" | "Status" | "Data and files" | "People and AI";
  Regular: ComponentType;
  Filled: ComponentType;
};

const iconCatalog: IconPair[] = [
  { name: "Home20", usage: "Overview or home route", group: "Navigation", Regular: Home20Regular, Filled: Home20Filled },
  { name: "Navigation20", usage: "Mobile drawer menu toggle", group: "Navigation", Regular: Navigation20Regular, Filled: Navigation20Filled },
  { name: "Search20", usage: "Global or table search input", group: "Navigation", Regular: Search20Regular, Filled: Search20Filled },
  { name: "Settings20", usage: "Data configuration and rules", group: "Navigation", Regular: Settings20Regular, Filled: Settings20Filled },
  { name: "Globe20", usage: "External risk and basin context", group: "Navigation", Regular: Globe20Regular, Filled: Globe20Filled },
  { name: "Add20", usage: "Create case or add note", group: "Actions", Regular: Add20Regular, Filled: Add20Filled },
  { name: "Edit20", usage: "Modify draft or rationale", group: "Actions", Regular: Edit20Regular, Filled: Edit20Filled },
  { name: "Filter20", usage: "Faceted queue filtering", group: "Actions", Regular: Filter20Regular, Filled: Filter20Filled },
  { name: "ArrowDownload20", usage: "Download CSV or report", group: "Actions", Regular: ArrowDownload20Regular, Filled: ArrowDownload20Filled },
  { name: "Share20", usage: "Share case with collaborators", group: "Actions", Regular: Share20Regular, Filled: Share20Filled },
  { name: "Dismiss20", usage: "Close dialog or clear input", group: "Actions", Regular: Dismiss20Regular, Filled: Dismiss20Filled },
  { name: "CheckmarkCircle20", usage: "Passed validation or confirmed state", group: "Status", Regular: CheckmarkCircle20Regular, Filled: CheckmarkCircle20Filled },
  { name: "Warning20", usage: "Needs review or human gate", group: "Status", Regular: Warning20Regular, Filled: Warning20Filled },
  { name: "ErrorCircle20", usage: "Needs action or failed check", group: "Status", Regular: ErrorCircle20Regular, Filled: ErrorCircle20Filled },
  { name: "Info20", usage: "Methodology or coverage note", group: "Status", Regular: Info20Regular, Filled: Info20Filled },
  { name: "Alert20", usage: "Notification feed indicator", group: "Status", Regular: Alert20Regular, Filled: Alert20Filled },
  { name: "DataTrending20", usage: "Trend and forecast series", group: "Data and files", Regular: DataTrending20Regular, Filled: DataTrending20Filled },
  { name: "DataBarVertical20", usage: "Categorical bar comparison", group: "Data and files", Regular: DataBarVertical20Regular, Filled: DataBarVertical20Filled },
  { name: "Document20", usage: "Evidence brief or raw source file", group: "Data and files", Regular: Document20Regular, Filled: Document20Filled },
  { name: "Folder20", usage: "Active cases collection", group: "Data and files", Regular: Folder20Regular, Filled: Folder20Filled },
  { name: "People20", usage: "Human reviewer or shared team", group: "People and AI", Regular: People20Regular, Filled: People20Filled },
  { name: "Sparkle20", usage: "Explicit AI draft or match marker", group: "People and AI", Regular: Sparkle20Regular, Filled: Sparkle20Filled },
];

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalL,
  },
  header: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
  },
  toolbar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
  },
  search: {
    flex: "1 1 260px",
    minWidth: "200px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))",
    gap: tokens.spacingHorizontalM,
  },
  card: {
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr)",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingHorizontalM,
    border: `${tokens.strokeWidthThin} solid var(--color-line-soft)`,
    boxShadow: "none",
  },
  glyphBox: {
    display: "grid",
    placeItems: "center",
    width: "36px",
    height: "36px",
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface-muted)",
    color: "var(--color-ink)",
  },
  code: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    color: "var(--color-ink)",
  },
  muted: {
    color: "var(--color-ink-muted)",
  },
});

function IconsShowcase({ initialStyle = "regular" }: { initialStyle?: "regular" | "filled" }) {
  const styles = useStyles();
  const [query, setQuery] = useState("");
  const [variant, setVariant] = useState<"regular" | "filled">(initialStyle);
  const filtered = useMemo(
    () =>
      iconCatalog.filter((item) =>
        `${item.name} ${item.usage} ${item.group}`.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  );

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <Title3 as="h2">Fluent System Icons pairing rule</Title3>
        <Caption1 className={styles.muted}>
          Use Regular icons for resting controls and navigation items; switch to the matching Filled icon when a tab or rail item is active.
        </Caption1>
      </div>

      <div className={styles.toolbar}>
        <Input
          className={styles.search}
          contentBefore={<Search20Regular aria-hidden />}
          aria-label="Search icons by name or usage"
          placeholder="Search Home, Warning, Data, Sparkle…"
          value={query}
          onChange={(_, data) => setQuery(data.value)}
        />
        <Button
          appearance={variant === "regular" ? "primary" : "secondary"}
          onClick={() => setVariant("regular")}
        >
          Show regular (resting)
        </Button>
        <Button
          appearance={variant === "filled" ? "primary" : "secondary"}
          onClick={() => setVariant("filled")}
        >
          Show filled (selected)
        </Button>
      </div>

      <div className={styles.grid}>
        {filtered.map((item) => {
          const Icon = variant === "filled" ? item.Filled : item.Regular;
          const suffix = variant === "filled" ? "Filled" : "Regular";
          return (
            <Card className={styles.card} appearance="outline" key={item.name}>
              <span className={styles.glyphBox} aria-hidden>
                <Icon />
              </span>
              <div>
                <div className={styles.code}>{`${item.name}${suffix}`}</div>
                <Caption1 className={styles.muted}>
                  {item.group} · {item.usage}
                </Caption1>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/Icons (Fluent System Icons)",
  component: IconsShowcase,
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof IconsShowcase>;

export default meta;
type Story = StoryObj<typeof meta>;

export const RegularRestingIcons: Story = {
  name: "Regular vs Filled icon browser",
  args: { initialStyle: "regular" },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("Home20Regular")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Show filled (selected)" }));
    await expect(canvas.getByText("Home20Filled")).toBeVisible();
  },
};
