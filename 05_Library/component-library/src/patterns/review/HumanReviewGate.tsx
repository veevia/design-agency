"use client";

import {
  Badge,
  Button,
  Card,
  CardFooter,
  CardHeader,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  Checkmark20Regular,
  Dismiss20Regular,
} from "@fluentui/react-icons";
import type { ReactNode } from "react";
import { StateNotice } from "../../components/feedback/StateNotice";
import { StatusBadge } from "../../components/status/StatusBadge";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../../components/feedback/DataStateView";

import { humanReviewStatus } from "../../components/status/statusVocabulary";
import { sectionLabel } from "../../foundations/style-recipes";
const useStyles = makeStyles({
  card: {
    maxWidth: "720px",
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    boxShadow: "none",
  },
  content: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalL,
  },
  summary: {
    margin: 0,
    color: "var(--color-ink-secondary)",
    lineHeight: tokens.lineHeightBase400,
  },
  evidence: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    margin: 0,
    padding: 0,
    listStyleType: "none",
  },
  evidenceRow: {
    display: "grid",
    gridTemplateColumns: "minmax(120px, 0.4fr) minmax(0, 1fr) auto",
    gap: tokens.spacingHorizontalM,
    alignItems: "center",
    paddingBlock: tokens.spacingVerticalS,
    borderTop: `${tokens.strokeWidthThin} solid var(--color-line)`,
    "@media (max-width: 560px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
  evidenceLabel: sectionLabel,
  evidenceValue: {
    color: "var(--color-ink)",
    overflowWrap: "anywhere",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: tokens.spacingHorizontalS,
    width: "100%",
  },
  busyStatus: {
    marginInlineEnd: "auto",
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
    ":empty": {
      display: "none",
    },
  },
});

export type HumanReviewState =
  | "pending"
  | "approved"
  | "changes-requested"
  | "blocked";

export type HumanReviewEvidence = {
  label: string;
  value: ReactNode;
  source?: ReactNode;
};

export type HumanReviewGateProps = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  title: ReactNode;
  summary: ReactNode;
  state?: HumanReviewState;
  evidence?: ReadonlyArray<HumanReviewEvidence>;
  approveLabel?: string;
  requestChangesLabel?: string;
  /**
   * The decision is being recorded. Buttons stay in place but inert, so
   * keyboard focus is not lost while the request runs.
   */
  busy?: boolean;
  busyLabel?: string;
  onApprove?: () => void;
  onRequestChanges?: () => void;
};

export function HumanReviewGate({
  dataState = "ready",
  dataStateDetails,
  title,
  summary,
  state = "pending",
  evidence = [],
  approveLabel = "Approve",
  requestChangesLabel = "Request changes",
  busy = false,
  busyLabel = "Recording decision…",
  onApprove,
  onRequestChanges,
}: HumanReviewGateProps) {
  const styles = useStyles();
  // Never offer approval on evidence the reviewer has not been shown.
  const canAct =
    dataState === "ready" &&
    state === "pending" &&
    (onApprove !== undefined || onRequestChanges !== undefined);

  return (
    <Card className={styles.card}>
      <CardHeader
        header={<strong>{title}</strong>}
        action={
          <StatusBadge variant={humanReviewStatus[state].tone} dot>
            {humanReviewStatus[state].label}
          </StatusBadge>
        }
      />
      <DataStateView status={dataState} {...dataStateDetails}>
        <div className={styles.content}>
          {state === "approved" ? (
            <StateNotice
              tone="success"
              title="Approved"
              description="The human gate is complete. The recorded decision can move to its next reversible step."
            />
          ) : null}
          {state === "changes-requested" ? (
            <StateNotice
              tone="warning"
              title="Changes requested"
              description="The proposal remains non-executable until the requested evidence or wording is updated."
            />
          ) : null}
          {state === "blocked" ? (
            <StateNotice
              tone="error"
              title="Review blocked"
              description="Resolve the stated blocker before this proposal can be considered again."
            />
          ) : null}
          <p className={styles.summary}>{summary}</p>
          {evidence.length > 0 ? (
            <ul className={styles.evidence}>
              {evidence.map((item, index) => (
                <li
                  className={styles.evidenceRow}
                  key={`${item.label}-${index}`}
                >
                  <span className={styles.evidenceLabel}>{item.label}</span>
                  <span className={styles.evidenceValue}>{item.value}</span>
                  {item.source ? (
                    <Badge appearance="outline" color="informative" size="small">
                      {item.source}
                    </Badge>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </DataStateView>
      {canAct ? (
        <CardFooter>
          <div className={styles.actions} aria-busy={busy || undefined}>
            <span className={styles.busyStatus} role="status">
              {busy ? busyLabel : null}
            </span>
            {onRequestChanges ? (
              <Button
                icon={<Dismiss20Regular />}
                disabledFocusable={busy}
                onClick={onRequestChanges}
              >
                {requestChangesLabel}
              </Button>
            ) : null}
            {onApprove ? (
              <Button
                appearance="primary"
                icon={<Checkmark20Regular />}
                disabledFocusable={busy}
                onClick={onApprove}
              >
                {approveLabel}
              </Button>
            ) : null}
          </div>
        </CardFooter>
      ) : null}
    </Card>
  );
}
