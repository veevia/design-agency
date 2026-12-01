"use client";

import {
  Badge,
  makeStyles,
  mergeClasses,
  tokens,
} from "@fluentui/react-components";
import type { CSSProperties, ReactNode } from "react";
import {
  caseStepStatus,
  statusBadgeColor,
  type CaseStepState,
} from "../../components/status/statusVocabulary";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../../components/feedback/DataStateView";

const narrow = "@media (max-width: 479px)";

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: 0,
    margin: 0,
    padding: 0,
    listStyleType: "none",
  },
  step: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "36px minmax(0, 1fr)",
    gap: tokens.spacingHorizontalM,
    paddingBottom: tokens.spacingVerticalXL,
  },
  marker: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    width: "32px",
    height: "32px",
    border: `${tokens.strokeWidthThin} solid var(--color-line-control)`,
    borderRadius: tokens.borderRadiusCircular,
    background: "var(--color-surface)",
    color: "var(--color-ink)",
    fontWeight: tokens.fontWeightSemibold,
    zIndex: 1,
  },
  active: {
    border: `${tokens.strokeWidthThick} solid var(--color-ink)`,
    color: "var(--color-ink)",
  },
  complete: {
    border: `${tokens.strokeWidthThin} solid var(--color-success)`,
    background: "var(--color-success-soft)",
    color: "var(--color-success-ink)",
  },
  connector: {
    "::after": {
      position: "absolute",
      top: "36px",
      left: "15px",
      width: "2px",
      height: "calc(100% - 40px)",
      background: "var(--color-line)",
      content: '""',
    },
  },
  // Horizontal steps stack marker over title so the connector runs between
  // markers instead of through the step names.
  rootHorizontal: {
    gridTemplateColumns: "repeat(var(--case-stepper-count), minmax(0, 1fr))",
    alignItems: "start",
    [narrow]: {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
  stepHorizontal: {
    gridTemplateColumns: "minmax(0, 1fr)",
    rowGap: tokens.spacingVerticalS,
    minWidth: 0,
    paddingBottom: 0,
    paddingRight: tokens.spacingHorizontalS,
    [narrow]: {
      gridTemplateColumns: "36px minmax(0, 1fr)",
      paddingBottom: tokens.spacingVerticalM,
      paddingRight: 0,
    },
  },
  connectorHorizontal: {
    "::after": {
      top: "15px",
      left: "40px",
      width: "calc(100% - 48px)",
      height: "2px",
    },
    [narrow]: {
      "::after": {
        top: "36px",
        left: "15px",
        width: "2px",
        height: "calc(100% - 40px)",
      },
    },
  },
  body: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXS,
    minWidth: 0,
  },
  header: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
  },
  compactBody: {
    gap: 0,
  },
  title: {
    margin: 0,
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
    overflowWrap: "break-word",
  },
  titleCompact: {
    fontSize: tokens.fontSizeBase300,
  },
  stateText: {
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
  },
  content: {
    color: "var(--color-ink-secondary)",
    lineHeight: tokens.lineHeightBase400,
  },
});

export type CaseStep = {
  id: string;
  title: ReactNode;
  content?: ReactNode;
  state: CaseStepState;
  note?: ReactNode;
};

export type CaseStepperProps = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  steps: CaseStep[];
  orientation?: "vertical" | "horizontal";
  compact?: boolean;
  ariaLabel?: string;
  headingLevel?: "h2" | "h3" | "h4";
};

export function CaseStepper({
  dataState = "ready",
  dataStateDetails,
  steps,
  orientation = "vertical",
  compact = false,
  ariaLabel = "Case progress",
  headingLevel = "h3",
}: CaseStepperProps) {
  const styles = useStyles();
  const horizontal = orientation === "horizontal";
  const Heading = headingLevel;

  return (
    <DataStateView status={dataState} {...dataStateDetails}>
      <ol
        className={mergeClasses(styles.root, horizontal && styles.rootHorizontal)}
        aria-label={ariaLabel}
        style={
          horizontal
            ? ({ "--case-stepper-count": steps.length } as CSSProperties)
            : undefined
        }
      >
        {steps.map((step, index) => {
          const status = caseStepStatus[step.state];
          return (
            <li
              className={mergeClasses(
                styles.step,
                horizontal && styles.stepHorizontal,
                index < steps.length - 1 && styles.connector,
                horizontal &&
                  index < steps.length - 1 &&
                  styles.connectorHorizontal,
              )}
              key={step.id}
              aria-current={step.state === "current" ? "step" : undefined}
            >
              <span
                className={mergeClasses(
                  styles.marker,
                  step.state === "current" && styles.active,
                  step.state === "complete" && styles.complete,
                )}
                aria-hidden
              >
                {step.state === "complete" ? "✓" : index + 1}
              </span>
              <div className={mergeClasses(styles.body, compact && styles.compactBody)}>
                <div className={styles.header}>
                  <Heading
                    className={mergeClasses(styles.title, compact && styles.titleCompact)}
                  >
                    {step.title}
                  </Heading>
                  {compact ? (
                    <span className={styles.stateText}>{status.label}</span>
                  ) : (
                    <Badge appearance="tint" color={statusBadgeColor[status.tone]}>
                      {status.label}
                    </Badge>
                  )}
                </div>
                {!compact && step.content ? (
                  <div className={styles.content}>{step.content}</div>
                ) : null}
                {!compact && step.note ? (
                  <div className={styles.content}>{step.note}</div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </DataStateView>
  );
}
