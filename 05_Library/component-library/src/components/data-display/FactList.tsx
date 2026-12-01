"use client";

import { makeStyles, mergeClasses, tokens } from "@fluentui/react-components";
import type { ReactNode } from "react";

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(min(180px, 100%), 1fr))",
    gap: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    margin: 0,
  },
  stacked: {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
  inline: {
    gridTemplateColumns: "minmax(0, 2fr) minmax(0, 3fr)",
    gap: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
  },
  item: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
    minWidth: 0,
  },
  inlineItem: {
    display: "contents",
  },
  term: {
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
  },
  value: {
    margin: 0,
    minWidth: 0,
    color: "var(--color-ink)",
    fontSize: tokens.fontSizeBase300,
    fontVariantNumeric: "tabular-nums",
    overflowWrap: "anywhere",
  },
  hint: {
    display: "block",
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
  },
});

export type FactListItem = {
  id?: string;
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
};

export type FactListProps = {
  items: FactListItem[];
  /** `grid` flows into columns, `stacked` is one column, `inline` pairs label and value. */
  layout?: "grid" | "stacked" | "inline";
  ariaLabel?: string;
};

/** Record metadata as a semantic description list that reflows at any width. */
export function FactList({ items, layout = "grid", ariaLabel }: FactListProps) {
  const styles = useStyles();
  return (
    <dl
      className={mergeClasses(
        styles.root,
        layout === "stacked" && styles.stacked,
        layout === "inline" && styles.inline,
      )}
      aria-label={ariaLabel}
    >
      {items.map((item, index) => (
        <div
          className={layout === "inline" ? styles.inlineItem : styles.item}
          key={item.id ?? index}
        >
          <dt className={styles.term}>{item.label}</dt>
          <dd className={styles.value}>
            {item.value}
            {item.hint ? <span className={styles.hint}>{item.hint}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
