"use client";

import { makeStyles, tokens, Title2 } from "@fluentui/react-components";
import { layoutGateWidths } from "../../../.storybook/layout-gate";
import { FactList } from "../../components/data-display/FactList";
import { ResponsiveTable } from "../../components/data-display/ResponsiveTable";
import { PageHeader } from "../../components/layout/PageHeader";
import { StatusBadge } from "../../components/status/StatusBadge";

type Contract = {
  id: string;
  area: "Checked on every story" | "Text and color" | "Keyboard and names";
  rule: string;
  why: string;
  checkedBy: string;
  automated: boolean;
};

const widths = layoutGateWidths.map((width) => `${width}`).join(", ");

export const accessibilityContracts: Contract[] = [
  {
    id: "axe",
    area: "Checked on every story",
    rule: "Every story passes axe with no violations, in light and in dark mode.",
    why: "Catches missing names and roles, and text contrast below 4.5:1, before anyone reviews the story.",
    checkedBy: "npm run test-storybook (storybook and storybook-dark projects)",
    automated: true,
  },
  {
    id: "layout",
    area: "Checked on every story",
    rule: `Every story fits at ${widths} px: no sideways page scroll and no control cut off.`,
    why: "People open the same screen on a phone, a tablet, a laptop and a wall display.",
    checkedBy: "Layout gate in npm run test-storybook",
    automated: true,
  },
  {
    id: "behavior",
    area: "Checked on every story",
    rule: "Each story's play test drives the component the way a person would: by role, name and keyboard.",
    why: "A story that renders can still be impossible to use; the play test proves the main task works.",
    checkedBy: "Play tests in npm run test-storybook",
    automated: true,
  },
  {
    id: "text-size",
    area: "Text and color",
    rule: "Text is at least 12 px: use Caption1 and tokens.fontSizeBase200, never Caption2 or fontSizeBase100.",
    why: "10 px text fails readability on dense operational screens.",
    checkedBy: "npm run verify:styles (min-text-size)",
    automated: true,
  },
  {
    id: "color-roles",
    area: "Text and color",
    rule: "Colors come from the --color-* roles, never literals or raw Fluent color tokens.",
    why: "Roles keep contrast correct in every design profile and color mode.",
    checkedBy: "npm run verify:styles (color-token)",
    automated: true,
  },
  {
    id: "color-alone",
    area: "Text and color",
    rule: "Status is never shown by color alone: every badge has a text label, and grids add a symbol and a legend.",
    why: "About 1 in 12 men cannot tell red from green.",
    checkedBy: "StatusBadge requires a label; review",
    automated: false,
  },
  {
    id: "case",
    area: "Text and color",
    rule: "Labels are written in sentence case with normal tracking, not transformed to capitals.",
    why: "Capitals are harder to read and screen readers may spell them out.",
    checkedBy: "npm run verify:styles (sentence-case, tracking) and verify:wording",
    automated: true,
  },
  {
    id: "keyboard",
    area: "Keyboard and names",
    rule: "Every action is reachable by keyboard and shows a focus ring.",
    why: "Keyboard and switch users have no other way in.",
    checkedBy: "Play tests and axe",
    automated: true,
  },
  {
    id: "single-choice",
    area: "Keyboard and names",
    rule: "A single choice among peers is a radio group: Tab enters at the selected item and arrow keys move it.",
    why: "Screen readers announce the group and the position, so the choice makes sense without seeing it.",
    checkedBy: "SegmentedControl and selectable ResponsiveTable play tests",
    automated: true,
  },
  {
    id: "unique-names",
    area: "Keyboard and names",
    rule: "Repeated actions name their item, such as Open Line 3, so each one is unique.",
    why: "A list of ten identical Open buttons tells a screen reader user nothing.",
    checkedBy: "Play tests query by name and fail on duplicates",
    automated: true,
  },
  {
    id: "regions",
    area: "Keyboard and names",
    rule: "Tables, lists, dialogs and regions have an accessible name, usually from their heading.",
    why: "Named landmarks let people jump straight to the part they need.",
    checkedBy: "axe and play tests",
    automated: true,
  },
];

const areas = [...new Set(accessibilityContracts.map((contract) => contract.area))];
const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXXL,
    maxWidth: "1240px",
  },
  section: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalL,
  },
  heading: {
    margin: 0,
  },
  intro: {
    maxWidth: "72ch",
    margin: 0,
    color: "var(--color-ink-secondary)",
  },
});

/** Shared Core's accessibility and responsive contract, and the check behind each rule. */
export function AccessibilityAndResponsive() {
  const styles = useStyles();
  const automated = accessibilityContracts.filter((contract) => contract.automated).length;

  return (
    <main className={styles.root}>
      <PageHeader
        title="Accessibility and responsive"
        caption="The rules every component and product follows, and the check that holds each one. A rule without a check is reviewed by a person."
        secondary={
          <FactList
            layout="inline"
            ariaLabel="Contract summary"
            items={[
              { id: "rules", label: "Rules", value: accessibilityContracts.length },
              { id: "automated", label: "Checked automatically", value: automated },
              { id: "widths", label: "Review widths", value: `${widths} px` },
              { id: "contrast", label: "Text contrast", value: "4.5:1" },
            ]}
          />
        }
      />

      {areas.map((area) => (
        <section className={styles.section} key={area} aria-labelledby={`contract-${slug(area)}`}>
          <Title2 as="h2" className={styles.heading} id={`contract-${slug(area)}`}>
            {area}
          </Title2>
          <ResponsiveTable
            label={`${area} rules`}
            rows={accessibilityContracts.filter((contract) => contract.area === area)}
            getRowId={(contract) => contract.id}
            cardTitle={(contract) => contract.rule}
            columns={[
              { id: "rule", header: "Rule", hideInCards: true, cell: (contract) => contract.rule },
              { id: "why", header: "Why", cell: (contract) => contract.why },
              {
                id: "checked",
                header: "Checked by",
                cell: (contract) =>
                  contract.automated ? (
                    contract.checkedBy
                  ) : (
                    <StatusBadge variant="warning" dot>
                      {contract.checkedBy}
                    </StatusBadge>
                  ),
              },
            ]}
          />
        </section>
      ))}

      <section className={styles.section} aria-labelledby="contract-exceptions">
        <Title2 as="h2" className={styles.heading} id="contract-exceptions">
          Exceptions
        </Title2>
        <p className={styles.intro}>
          A story may narrow the layout gate with <code>parameters.layoutGate</code>, for example to ignore an
          intentional crop, and may relax an axe rule owned by Fluent itself. Each exception sits next to the story with
          a comment saying why. Style exceptions live in <code>scripts/verify-styles.mjs</code> and need a reason.
        </p>
      </section>
    </main>
  );
}
