"use client";

import {
  Badge,
  Button,
  Caption1,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  Database20Regular,
  Info20Regular,
  Warning20Regular,
} from "@fluentui/react-icons";
import type { ReactNode } from "react";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../feedback/DataStateView";

const useStyles = makeStyles({
  root: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    minHeight: "34px",
    color: "var(--color-ink-secondary)",
  },
  icon: {
    display: "inline-flex",
    color: "var(--color-ink-tertiary)",
  },
  text: {
    minWidth: 0,
  },
  separator: {
    color: "var(--color-line-control)",
  },
  note: {
    color: "var(--color-ink-tertiary)",
  },
});

export type SourceFreshnessProps = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  source: ReactNode;
  asOf?: ReactNode;
  itemCount?: number;
  mode?: "live" | "snapshot" | "demo" | "example";
  freshness?: "current" | "stale" | "unknown";
  note?: ReactNode;
  onDetails?: () => void;
};

export function SourceFreshness({
  dataState = "ready",
  dataStateDetails,
  source,
  asOf,
  itemCount,
  mode = "live",
  freshness = "unknown",
  note,
  onDetails,
}: SourceFreshnessProps) {
  const styles = useStyles();
  const freshnessLabel =
    freshness === "current"
      ? "Current"
      : freshness === "stale"
        ? "Refresh needed"
        : "Freshness unknown";

  return (
    <div className={styles.root} role="group" aria-label="Data source and freshness">
      <span className={styles.icon} aria-hidden>
        {freshness === "stale" ? <Warning20Regular /> : <Database20Regular />}
      </span>
      {dataState !== "ready" ? (
        <Caption1 className={styles.text}>
          <strong>{source}</strong>
        </Caption1>
      ) : null}
      <DataStateView status={dataState} variant="inline" {...dataStateDetails}>
        <Caption1 className={styles.text}>
          <strong>{source}</strong>
          {mode !== "live" ? (
            <>
              <span className={styles.separator}> · </span>
              {mode === "snapshot" ? "Snapshot" : mode === "demo" ? "Demo data" : "Example data"}
            </>
          ) : null}
          {itemCount !== undefined ? (
            <>
              <span className={styles.separator}> · </span>
              {itemCount} records
            </>
          ) : null}
          {asOf ? (
            <>
              <span className={styles.separator}> · </span>
              As of {asOf}
            </>
          ) : null}
        </Caption1>
        <Badge
          appearance="tint"
          color={
            freshness === "current"
              ? "success"
              : freshness === "stale"
                ? "warning"
                : "subtle"
          }
          size="small"
        >
          {freshnessLabel}
        </Badge>
        {note ? <Caption1 className={styles.note}>{note}</Caption1> : null}
        {onDetails ? (
          <Button
            appearance="transparent"
            size="small"
            icon={<Info20Regular />}
            onClick={onDetails}
          >
            Details
          </Button>
        ) : null}
      </DataStateView>
    </div>
  );
}
