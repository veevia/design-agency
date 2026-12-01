"use client";

import {
  Caption1,
  makeStyles,
  tokens,
  Title2,
} from "@fluentui/react-components";
import type { ReactNode } from "react";
import { sectionLabel } from "../../foundations/style-recipes";

const useStyles = makeStyles({
  hero: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXS,
    paddingBlock: tokens.spacingVerticalL,
  },
  eyebrowRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
  },
  eyebrow: sectionLabel,
  title: {
    margin: 0,
  },
  caption: {
    maxWidth: "72ch",
    color: "var(--color-ink-secondary)",
    lineHeight: tokens.lineHeightBase400,
  },
});

export function PageHero({
  title,
  caption,
  eyebrow,
  status,
}: {
  title: ReactNode;
  caption?: ReactNode;
  eyebrow?: ReactNode;
  status?: ReactNode;
}) {
  const styles = useStyles();

  return (
    <header className={styles.hero}>
      {eyebrow || status ? (
        <div className={styles.eyebrowRow}>
          {eyebrow ? <Caption1 className={styles.eyebrow}>{eyebrow}</Caption1> : null}
          {status}
        </div>
      ) : null}
      <Title2 className={styles.title} as="h1">
        {title}
      </Title2>
      {caption ? <Caption1 className={styles.caption}>{caption}</Caption1> : null}
    </header>
  );
}
