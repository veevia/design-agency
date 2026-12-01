"use client";

import {
  Button,
  makeStyles,
  Skeleton,
  SkeletonItem,
  tokens,
} from "@fluentui/react-components";
import {
  ArrowClockwise16Regular,
  ErrorCircle16Regular,
} from "@fluentui/react-icons";
import type { ReactNode } from "react";
import { EmptyState } from "./EmptyState";
import { StateNotice } from "./StateNotice";
import { visuallyHidden } from "../../foundations/style-recipes";
import { useDesignProfile } from "../../foundations/WorkspaceProvider";

/** The four states every data view renders: the happy path plus loading, error and empty. */
export type DataViewStatus = "ready" | "loading" | "error" | "empty";

export type DataStateDetails = {
  /** Announced to assistive technology while loading. */
  loadingLabel?: string;
  /** Placeholder rows shown while loading. */
  skeletonRows?: number;
  errorTitle?: ReactNode;
  errorDescription?: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  emptyTitle?: ReactNode;
  /** Say what to do next, not just that nothing is here. */
  emptyDescription?: ReactNode;
  emptyAction?: ReactNode;
};

export type DataStateViewProps = DataStateDetails & {
  status?: DataViewStatus;
  /**
   * `block` (default) suits tables, panels and cards. `inline` suits compact
   * visuals such as strips, badges and single values: a one-line skeleton, a
   * short error with retry, or a muted empty label.
   */
  variant?: "block" | "inline";
  children?: ReactNode;
};

const useStyles = makeStyles({
  loading: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
  },
  row: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr)",
    gap: tokens.spacingHorizontalM,
  },
  inline: {
    display: "inline-flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalXS,
    minWidth: 0,
    maxWidth: "100%",
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
  },
  inlineSkeleton: {
    width: "96px",
    maxWidth: "100%",
  },
  inlineError: {
    color: "var(--color-error-ink)",
  },
  inlineIcon: {
    flexShrink: 0,
  },
  message: {
    margin: 0,
    paddingBlock: tokens.spacingVerticalL,
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
  },
  srOnly: visuallyHidden,
});

/** "Loading data" becomes "Loading data…"; a label that already ends a sentence is kept. */
const loadingWords = (label: string) => (/[….!?]$/.test(label) ? label : `${label}…`);

export function DataStateView({
  status = "ready",
  children,
  loadingLabel = "Loading data",
  skeletonRows = 3,
  errorTitle = "This data could not be loaded",
  errorDescription = "Check the source connection, then try again.",
  onRetry,
  retryLabel = "Try again",
  emptyTitle = "Nothing to show yet",
  emptyDescription = "Change the filters or connect a source with data for this view.",
  emptyAction,
  variant = "block",
}: DataStateViewProps) {
  const styles = useStyles();
  const sayLoading = useDesignProfile().states?.loading === "message";

  if (variant === "inline" && status !== "ready") {
    if (status === "loading" && sayLoading) {
      return (
        <span className={styles.inline} role="status" aria-live="polite" aria-busy="true">
          {loadingWords(loadingLabel)}
        </span>
      );
    }
    if (status === "loading") {
      return (
        <span className={styles.inline} role="status" aria-live="polite" aria-busy="true">
          <span className={styles.srOnly}>{loadingLabel}</span>
          <Skeleton className={styles.inlineSkeleton} aria-hidden>
            <SkeletonItem size={12} />
          </Skeleton>
        </span>
      );
    }
    if (status === "error") {
      return (
        <span className={`${styles.inline} ${styles.inlineError}`} role="alert">
          <ErrorCircle16Regular className={styles.inlineIcon} aria-hidden />
          <span>{errorTitle}</span>
          {onRetry ? (
            <Button
              appearance="transparent"
              size="small"
              icon={<ArrowClockwise16Regular />}
              onClick={onRetry}
            >
              {retryLabel}
            </Button>
          ) : null}
        </span>
      );
    }
    return (
      <span className={styles.inline} role="status">
        <span>{emptyTitle}</span>
        {emptyAction}
      </span>
    );
  }

  if (status === "loading" && sayLoading) {
    return (
      <p className={styles.message} role="status" aria-live="polite" aria-busy="true">
        {loadingWords(loadingLabel)}
      </p>
    );
  }

  if (status === "loading") {
    return (
      <div className={styles.loading} role="status" aria-live="polite" aria-busy="true">
        <span className={styles.srOnly}>{loadingLabel}</span>
        <Skeleton aria-hidden>
          <div className={styles.loading}>
            {Array.from({ length: Math.max(1, skeletonRows) }, (_, index) => (
              <div className={styles.row} key={index}>
                <SkeletonItem size={16} />
                <SkeletonItem size={16} />
                <SkeletonItem size={16} />
              </div>
            ))}
          </div>
        </Skeleton>
      </div>
    );
  }

  if (status === "error") {
    return (
      <StateNotice
        tone="error"
        title={errorTitle}
        description={errorDescription}
        action={
          onRetry ? (
            <Button
              appearance="secondary"
              size="small"
              icon={<ArrowClockwise16Regular />}
              onClick={onRetry}
            >
              {retryLabel}
            </Button>
          ) : undefined
        }
      />
    );
  }

  if (status === "empty") {
    return (
      <EmptyState title={emptyTitle} caption={emptyDescription} action={emptyAction} />
    );
  }

  return <>{children}</>;
}
