"use client";

import {
  Badge,
  Caption1,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import type { ReactNode } from "react";
import { EmptyState } from "../feedback/EmptyState";
import { decisionEntryStatus, statusBadgeColor } from "../status/statusVocabulary";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../feedback/DataStateView";

const useStyles = makeStyles({
  root: {
    margin: 0,
    padding: 0,
    listStyleType: "none",
  },
  entry: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "24px minmax(0, 1fr)",
    gap: tokens.spacingHorizontalM,
    paddingBottom: tokens.spacingVerticalL,
  },
  connector: {
    "::after": {
      position: "absolute",
      top: "18px",
      left: "11px",
      width: "2px",
      height: "calc(100% - 12px)",
      background: "var(--color-line)",
      content: '""',
    },
  },
  marker: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    placeItems: "center",
    width: "24px",
    height: "24px",
    border: `2px solid var(--color-line-control)`,
    borderRadius: tokens.borderRadiusCircular,
    background: "var(--color-surface)",
    zIndex: 1,
  },
  markerComplete: {
    border: `2px solid var(--color-success)`,
    background: "var(--color-success-soft)",
  },
  markerPending: {
    border: `2px solid var(--color-warning)`,
    background: "var(--color-warning-soft)",
  },
  markerBlocked: {
    border: `2px solid var(--color-error)`,
    background: "var(--color-error-soft)",
  },
  body: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXS,
    minWidth: 0,
  },
  heading: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalS,
  },
  title: {
    margin: 0,
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
  },
  detail: {
    margin: 0,
    color: "var(--color-ink-secondary)",
    lineHeight: tokens.lineHeightBase400,
  },
  meta: {
    color: "var(--color-ink-tertiary)",
  },
});

export type DecisionTimelineEntry = {
  id: string;
  title: ReactNode;
  detail?: ReactNode;
  actor?: ReactNode;
  date: ReactNode;
  state: "complete" | "pending" | "blocked" | "informational";
};

export type DecisionTimelineProps = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  entries: DecisionTimelineEntry[];
  ariaLabel?: string;
  empty?: ReactNode;
};

export function DecisionTimeline({
  dataState = "ready",
  dataStateDetails,
  entries,
  ariaLabel = "Decision history",
  empty = <EmptyState title="No decisions yet" caption="Recorded decisions will appear here in order." />,
}: DecisionTimelineProps) {
  const styles = useStyles();
  if (dataState !== "ready") {
    return <DataStateView status={dataState} {...dataStateDetails} />;
  }

  if (entries.length === 0) return <>{empty}</>;

  return (
    <ol className={styles.root} aria-label={ariaLabel}>
      {entries.map((entry, index) => (
        <li
          className={`${styles.entry} ${index < entries.length - 1 ? styles.connector : ""}`}
          key={entry.id}
        >
          <span
            className={[
              styles.marker,
              entry.state === "complete" ? styles.markerComplete : "",
              entry.state === "pending" ? styles.markerPending : "",
              entry.state === "blocked" ? styles.markerBlocked : "",
            ].join(" ")}
            aria-hidden
          />
          <div className={styles.body}>
            <div className={styles.heading}>
              <h3 className={styles.title}>{entry.title}</h3>
              <Badge
                appearance="tint"
                color={statusBadgeColor[decisionEntryStatus[entry.state].tone]}
                size="small"
              >
                {decisionEntryStatus[entry.state].label}
              </Badge>
            </div>
            {entry.detail ? <p className={styles.detail}>{entry.detail}</p> : null}
            <Caption1 className={styles.meta}>
              {entry.actor ? <>{entry.actor} · </> : null}
              {entry.date}
            </Caption1>
          </div>
        </li>
      ))}
    </ol>
  );
}
