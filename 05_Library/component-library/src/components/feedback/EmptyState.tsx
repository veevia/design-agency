"use client";

import {
  Body1,
  Caption1,
  Card,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import type { ReactNode } from "react";
import { StatusBadge } from "../status/StatusBadge";

const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: tokens.spacingVerticalS,
    padding: `${tokens.spacingVerticalXXL} ${tokens.spacingHorizontalXL}`,
    textAlign: "center",
    background: "var(--color-surface)",
    border: `${tokens.strokeWidthThin} dashed var(--color-line-control)`,
    borderRadius: tokens.borderRadiusMedium,
  },
  title: {
    fontWeight: tokens.fontWeightSemibold,
  },
  caption: {
    maxWidth: "56ch",
    color: "var(--color-ink-secondary)",
  },
});

export type EmptyStateProps = {
  title: ReactNode;
  caption?: ReactNode;
  badge?: ReactNode;
  action?: ReactNode;
};

export function EmptyState({
  title,
  caption,
  badge,
  action,
}: EmptyStateProps) {
  const styles = useStyles();

  return (
    <Card className={styles.root} role="status" appearance="outline">
      {badge ? <StatusBadge variant="neutral">{badge}</StatusBadge> : null}
      <Body1 className={styles.title}>{title}</Body1>
      {caption ? <Caption1 className={styles.caption}>{caption}</Caption1> : null}
      {action}
    </Card>
  );
}
