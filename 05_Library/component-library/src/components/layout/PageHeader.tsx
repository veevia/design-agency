"use client";

import { makeStyles, mergeClasses, tokens } from "@fluentui/react-components";
import type { ReactNode } from "react";
import { sectionLabel } from "../../foundations/style-recipes";

const useStyles = makeStyles({
  header: {
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    background: "var(--color-surface)",
    borderBottom: `${tokens.strokeWidthThin} solid var(--color-line)`,
  },
  row: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalM,
    minHeight: "72px",
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalXL}`,
    "@media (max-width: 720px)": {
      minHeight: "56px",
      padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    },
  },
  secondaryRow: {
    borderTop: `${tokens.strokeWidthThin} solid var(--color-line)`,
  },
  titleBlock: {
    display: "flex",
    flex: "1 1 360px",
    minWidth: 0,
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
  },
  eyebrow: sectionLabel,
  title: {
    margin: 0,
    color: "var(--color-ink)",
    fontSize: tokens.fontSizeHero700,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightHero700,
    letterSpacing: "-0.04em",
    "@media (max-width: 720px)": {
      fontSize: tokens.fontSizeBase600,
      lineHeight: tokens.lineHeightBase600,
    },
  },
  caption: {
    margin: 0,
    maxWidth: "72ch",
    color: "var(--color-ink-secondary)",
    lineHeight: tokens.lineHeightBase400,
  },
  right: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalS,
    marginLeft: "auto",
    "@media (max-width: 720px)": {
      width: "100%",
      marginLeft: 0,
    },
  },
  status: {
    display: "inline-flex",
    alignItems: "center",
  },
  actions: {
    display: "inline-flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalS,
  },
  secondary: {
    display: "flex",
    alignItems: "center",
    minWidth: 0,
    flex: "1 1 auto",
    overflow: "hidden",
  },
});

export type PageHeaderProps = {
  title: ReactNode;
  caption?: ReactNode;
  eyebrow?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  secondary?: ReactNode;
  secondaryActions?: ReactNode;
};

export function PageHeader({
  title,
  caption,
  eyebrow,
  status,
  actions,
  secondary,
  secondaryActions,
}: PageHeaderProps) {
  const styles = useStyles();
  const hasSecondary = Boolean(secondary || secondaryActions);

  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <div className={styles.titleBlock}>
          {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
          <h1 className={styles.title}>{title}</h1>
          {caption ? <p className={styles.caption}>{caption}</p> : null}
        </div>
        {status || actions ? (
          <div className={styles.right}>
            {status ? <div className={styles.status}>{status}</div> : null}
            {actions ? <div className={styles.actions}>{actions}</div> : null}
          </div>
        ) : null}
      </div>
      {hasSecondary ? (
        <div className={mergeClasses(styles.row, styles.secondaryRow)}>
          {secondary ? <div className={styles.secondary}>{secondary}</div> : null}
          {secondaryActions ? (
            <div className={styles.right}>{secondaryActions}</div>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
