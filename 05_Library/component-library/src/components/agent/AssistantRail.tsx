"use client";

import {
  Button,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import { Dismiss20Regular } from "@fluentui/react-icons";
import type { ReactNode } from "react";
import {
  AssistantHeader,
  type AssistantHeaderProps,
} from "./AgentIdentity";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../feedback/DataStateView";

const useStyles = makeStyles({
  rail: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gridTemplateRows: "auto minmax(0, 1fr) auto",
    width: "min(380px, 100vw)",
    height: "100dvh",
    borderLeft: `${tokens.strokeWidthThin} solid var(--color-line)`,
    background: "var(--color-surface)",
    boxShadow: tokens.shadow16,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingHorizontalM,
    borderBottom: `${tokens.strokeWidthThin} solid var(--color-line)`,
  },
  headerContent: {
    minWidth: 0,
    flex: 1,
  },
  thread: {
    minHeight: 0,
    overflowY: "auto",
    padding: tokens.spacingHorizontalL,
  },
  composer: {
    padding: tokens.spacingHorizontalM,
    borderTop: `${tokens.strokeWidthThin} solid var(--color-line)`,
  },
});

export type AssistantRailProps = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  header?: Omit<AssistantHeaderProps, "onInfo">;
  children: ReactNode;
  composer: ReactNode;
  onClose?: () => void;
  ariaLabel?: string;
};

export function AssistantRail({
  dataState = "ready",
  dataStateDetails,
  header,
  children,
  composer,
  onClose,
  ariaLabel = "Agent response rail",
}: AssistantRailProps) {
  const styles = useStyles();
  return (
    <aside className={styles.rail} aria-label={ariaLabel}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <AssistantHeader {...header} />
        </div>
        {onClose ? (
          <Button
            appearance="transparent"
            icon={<Dismiss20Regular />}
            aria-label="Close agent rail"
            onClick={onClose}
          />
        ) : null}
      </header>
      <div className={styles.thread}>
        <DataStateView status={dataState} {...dataStateDetails}>
          {children}
        </DataStateView>
      </div>
      <footer className={styles.composer}>{composer}</footer>
    </aside>
  );
}
