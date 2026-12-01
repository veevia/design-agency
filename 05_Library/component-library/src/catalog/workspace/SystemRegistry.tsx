"use client";

import {
  Badge,
  Card,
  Caption1,
  Input,
  InteractionTag,
  InteractionTagPrimary,
  makeStyles,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  TagGroup,
  tokens,
  Title2,
  Title3,
} from "@fluentui/react-components";
import { Search20Regular } from "@fluentui/react-icons";
import { useMemo, useState } from "react";
import registry from "../../../component-registry.json";

type EnrichedComponent = (typeof registry.components)[number] & {
  uiCategory?: string;
  purpose?: string;
  fluentBase?: string;
};

const uiCategories = [
  "All categories",
  "Buttons and actions",
  "Navigation",
  "Inputs and forms",
  "Titles and headers",
  "Cards and containers",
  "Notifications and status",
  "Tables and lists",
  "Data visualization",
  "AI and provenance",
  "Workflow patterns",
  "Core contracts",
] as const;

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXL,
    maxWidth: "1240px",
  },
  intro: {
    maxWidth: "84ch",
  },
  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))",
    gap: tokens.spacingHorizontalL,
  },
  card: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingHorizontalL,
    boxShadow: "none",
  },
  count: {
    fontSize: tokens.fontSizeHero700,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightHero700,
  },
  path: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    overflowWrap: "anywhere",
  },
  controls: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  search: {
    flex: "1 1 320px",
    minWidth: "240px",
  },
  select: {
    minWidth: "220px",
  },
  tableRegion: {
    maxWidth: "100%",
    overflow: "auto",
    border: `${tokens.strokeWidthThin} solid var(--color-line-soft)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface)",
  },
  table: {
    minWidth: "760px",
  },
  sourceCell: {
    minWidth: "240px",
    overflowWrap: "anywhere",
  },
  purposeCell: {
    minWidth: "260px",
  },
  chipGroup: {
    display: "flex",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalXS,
    marginTop: tokens.spacingVerticalS,
  },
  note: {
    color: "var(--color-ink-tertiary)",
  },
});

const allComponents = registry.components as EnrichedComponent[];

export function SystemRegistry() {
  const styles = useStyles();
  const [query, setQuery] = useState("");
  const [systemId, setSystemId] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("All categories");
  const normalized = query.trim().toLowerCase();
  const rows = useMemo(
    () =>
      allComponents.filter(
        (component) =>
          (systemId === "all" || component.systemId === systemId) &&
          (selectedCategory === "All categories" || component.uiCategory === selectedCategory) &&
          `${component.id} ${component.name} ${component.category} ${component.uiCategory ?? ""} ${component.purpose ?? ""} ${component.fluentBase ?? ""} ${component.maturity} ${component.source}`
            .toLowerCase()
            .includes(normalized),
      ),
    [normalized, selectedCategory, systemId],
  );
  const bySystem = useMemo(
    () =>
      Object.fromEntries(
        registry.systems.map((system) => [
          system.id,
          allComponents.filter(
            (component) => component.systemId === system.id,
          ).length,
        ]),
      ),
    [],
  );

  return (
    <main className={styles.root}>
      <section className={styles.intro}>
        <h1>Workspace UI system registry</h1>
        <p>
          Explore every reusable component by design-system usage category, plain-language
          purpose and Fluent v9 foundation. Foundations supplies published Fluent primitives,
          Shared Core owns brand-neutral contracts, and Design Systems (such as ClientSystem) supply
          brand tokens, recipes and domain compositions.
        </p>
      </section>

      <section className={styles.cards} aria-label="Registered design systems">
        {registry.systems.map((system) => (
          <Card className={styles.card} appearance="outline" key={system.id}>
            <div>
              <Badge appearance="tint" color="subtle">
                {system.kind}
              </Badge>
              <Title2 as="h2">{system.title}</Title2>
            </div>
            <span className={styles.count}>
              {system.id === "foundation" ? "Fluent v9" : bySystem[system.id]}
            </span>
            <Caption1 className={styles.note}>
              Story namespace: <code>{system.storyPrefix}</code>
              {" · "}Profile: <code>{system.designProfile}</code>
            </Caption1>
            {"designAuthority" in system ? (
              <code className={styles.path}>{system.designAuthority}</code>
            ) : (
              <Caption1 className={styles.note}>
                {system.id === "foundation"
                  ? "Fluent UI React v9, Charts v9 and System Icons organized by design usage."
                  : "Uses the workspace semantic-token contract and selected provider."}
              </Caption1>
            )}
          </Card>
        ))}
      </section>

      <section>
        <Title2 as="h2">Find components by usage purpose</Title2>
        <div className={styles.controls}>
          <Input
            className={styles.search}
            contentBefore={<Search20Regular aria-hidden />}
            aria-label="Search system registry"
            placeholder="Search by usage, component name, Fluent base or source"
            value={query}
            onChange={(_, data) => setQuery(data.value)}
          />
          <Select
            className={styles.select}
            aria-label="Filter registry by system"
            value={systemId}
            onChange={(_, data) => setSystemId(data.value)}
          >
            <option value="all">All systems</option>
            {registry.systems
              .filter((system) => system.id !== "foundation")
              .map((system) => (
                <option key={system.id} value={system.id}>
                  {system.title}
                </option>
              ))}
          </Select>
          <Caption1 className={styles.note}>
            {rows.length} of {allComponents.length} components
          </Caption1>
        </div>

        <TagGroup
          className={styles.chipGroup}
          aria-label="Filter by usage category"
          onDismiss={undefined}
        >
          {uiCategories.map((category) => {
            const active = selectedCategory === category;
            return (
              <InteractionTag
                key={category}
                value={category}
                appearance={active ? "brand" : "outline"}
              >
                <InteractionTagPrimary
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </InteractionTagPrimary>
              </InteractionTag>
            );
          })}
        </TagGroup>
      </section>

      <div className={styles.tableRegion}>
        <Table className={styles.table} aria-label="Workspace component registry">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>System</TableHeaderCell>
              <TableHeaderCell>Component</TableHeaderCell>
              <TableHeaderCell>Usage category</TableHeaderCell>
              <TableHeaderCell>When to use and Fluent v9 base</TableHeaderCell>
              <TableHeaderCell>Source</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((component) => (
              <TableRow key={component.id}>
                <TableCell>
                  <Badge appearance="outline">
                    {registry.systems.find(
                      (system) => system.id === component.systemId,
                    )?.title ?? component.systemId}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Title3 as="span">{component.name}</Title3>
                  <div>
                    <Caption1 className={styles.note}>
                      <span>{component.id}</span> · <span>{component.maturity}</span>
                    </Caption1>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge appearance="tint" color="subtle">
                    {component.uiCategory ?? component.category}
                  </Badge>
                </TableCell>
                <TableCell className={styles.purposeCell}>
                  <div>{component.purpose}</div>
                  {component.fluentBase ? (
                    <Caption1 className={styles.note}>
                      Fluent base: {component.fluentBase}
                    </Caption1>
                  ) : null}
                </TableCell>
                <TableCell className={styles.sourceCell}>
                  <code className={styles.path}>{component.source}</code>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </main>
  );
}
