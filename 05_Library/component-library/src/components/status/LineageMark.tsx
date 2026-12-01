"use client";

import { makeStyles, mergeClasses, tokens } from "@fluentui/react-components";
import type { ReactNode } from "react";
import { visuallyHidden } from "../../foundations/style-recipes";

/** Where a figure came from: source data, AI output or a person's decision. */
export type LineageKind = "input" | "ai" | "human";

export const lineageLabels: Record<LineageKind, string> = {
  input: "Source data",
  ai: "AI output",
  human: "Human decision",
};

const useStyles = makeStyles({
  root: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    minWidth: 0,
  },
  dot: {
    flexShrink: 0,
    width: "8px",
    height: "8px",
    borderRadius: tokens.borderRadiusCircular,
  },
  input: { background: "var(--color-lineage-input)" },
  ai: { background: "var(--color-lineage-ai)" },
  human: { background: "var(--color-lineage-human)" },
  hidden: visuallyHidden,
  legend: {
    display: "flex",
    flexWrap: "wrap",
    gap: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalL}`,
    margin: 0,
    padding: 0,
    listStyle: "none",
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
  },
});

export type LineageMarkProps = {
  kind: LineageKind;
  /** Visible text the mark labels, such as a tab, column head or block title. */
  children?: ReactNode;
};

/**
 * An 8 px dot that says where a figure came from. It labels tabs, column
 * heads, legends and summary blocks, always beside text: without children
 * it carries its meaning as hidden text, so color is never the only cue.
 */
export function LineageMark({ kind, children }: LineageMarkProps) {
  const styles = useStyles();
  return (
    <span className={styles.root} data-lineage={kind}>
      <span className={mergeClasses(styles.dot, styles[kind])} aria-hidden />
      {children ?? <span className={styles.hidden}>{lineageLabels[kind]}</span>}
    </span>
  );
}

export type LineageLegendProps = {
  kinds?: LineageKind[];
  /** Override a kind's label, such as "Raw plant inputs" for input. */
  labels?: Partial<Record<LineageKind, ReactNode>>;
  ariaLabel?: string;
};

/** Keys the lineage marks on a screen; show it once where the marks first appear. */
export function LineageLegend({
  kinds = ["input", "ai", "human"],
  labels,
  ariaLabel = "Where figures come from",
}: LineageLegendProps) {
  const styles = useStyles();
  return (
    <ul className={styles.legend} aria-label={ariaLabel}>
      {kinds.map((kind) => (
        <li key={kind}>
          <LineageMark kind={kind}>{labels?.[kind] ?? lineageLabels[kind]}</LineageMark>
        </li>
      ))}
    </ul>
  );
}
