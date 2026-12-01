"use client";

import {
  Body1,
  Button,
  Caption1,
  Card,
  makeStyles,
  mergeClasses,
  tokens,
} from "@fluentui/react-components";
import { ChevronRight16Regular } from "@fluentui/react-icons";
import type { ReactNode } from "react";
import { StatusBadge } from "../status/StatusBadge";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../feedback/DataStateView";

const useStyles = makeStyles({
  card: {
    minWidth: 0,
  },
  compact: {
    padding: tokens.spacingHorizontalS,
  },
  row: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    gap: tokens.spacingHorizontalM,
    alignItems: "flex-start",
  },
  body: {
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
  },
  title: {
    color: "var(--color-ink)",
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightBase300,
  },
  excerpt: {
    display: "-webkit-box",
    overflow: "hidden",
    color: "var(--color-ink-secondary)",
    lineHeight: tokens.lineHeightBase300,
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 2,
  },
  meta: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    color: "var(--color-ink-tertiary)",
  },
  separator: {
    color: "var(--color-line-control)",
  },
  chevron: {
    marginTop: tokens.spacingVerticalXS,
    color: "var(--color-ink-tertiary)",
  },
});

export type SourceItem = {
  id: string;
  title: ReactNode;
  actionLabel?: string;
  excerpt?: ReactNode;
  publisher?: ReactNode;
  date?: ReactNode;
  badge?: ReactNode;
  selected?: boolean;
};

export type SourceCardProps = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  source: SourceItem;
  compact?: boolean;
  onOpen?: (source: SourceItem) => void;
  onSelect?: (source: SourceItem) => void;
};

export function SourceCard({
  dataState = "ready",
  dataStateDetails,
  source,
  compact = false,
  onOpen,
  onSelect,
}: SourceCardProps) {
  const styles = useStyles();
  const interactive = onOpen !== undefined || onSelect !== undefined;
  const activate = () => {
    onOpen?.(source);
    onSelect?.(source);
  };
  return (
    <Card
      className={mergeClasses(styles.card, compact && styles.compact)}
      appearance="outline"
      style={
        source.selected
          ? { borderColor: "var(--color-ink)" }
          : undefined
      }
    >
      <div className={styles.row}>
        <div className={styles.body}>
          <Body1 className={styles.title}>{source.title}</Body1>
          <DataStateView status={dataState} {...dataStateDetails}>
            {!compact && source.excerpt ? (
              <Caption1 className={styles.excerpt}>{source.excerpt}</Caption1>
            ) : null}
            {source.publisher || source.date || source.badge || source.selected ? (
              <div className={styles.meta}>
                {source.publisher ? <Caption1>{source.publisher}</Caption1> : null}
                {source.publisher && source.date ? (
                  <span className={styles.separator} aria-hidden>
                    ·
                  </span>
                ) : null}
                {source.date ? <Caption1>{source.date}</Caption1> : null}
                {(source.publisher || source.date) && source.badge ? (
                  <span className={styles.separator} aria-hidden>
                    ·
                  </span>
                ) : null}
                {source.badge}
                {source.selected ? (
                  <StatusBadge variant="brand" size="small">
                    Selected
                  </StatusBadge>
                ) : null}
              </div>
            ) : null}
          </DataStateView>
        </div>
        {interactive ? (
          <Button
            appearance="subtle"
            size="small"
            icon={<ChevronRight16Regular className={styles.chevron} aria-hidden />}
            aria-label={source.actionLabel ?? "Open source"}
            onClick={activate}
          />
        ) : null}
      </div>
    </Card>
  );
}
