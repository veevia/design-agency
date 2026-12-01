"use client";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Badge,
  Button,
  makeStyles,
  mergeClasses,
  ProgressBar,
  ToggleButton,
  tokens,
} from "@fluentui/react-components";
import {
  Checkmark16Regular,
  Dismiss16Regular,
  Edit16Regular,
  Flag16Regular,
  Info16Regular,
  Subtract16Regular,
} from "@fluentui/react-icons";
import { useState, type ReactNode } from "react";
import { AgentIdChip } from "../agent/AgentIdentity";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "./DataStateView";
import { sectionLabel } from "../../foundations/style-recipes";

const useStyles = makeStyles({
  trio: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  label: {
    marginRight: tokens.spacingHorizontalS,
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
  },
  decisionActions: {
    display: "flex",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalS,
  },
  why: {
    width: "100%",
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
  },
  whyPanel: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
  },
  whyRow: {
    display: "grid",
    gridTemplateColumns: "minmax(120px, 160px) minmax(0, 1fr)",
    gap: tokens.spacingHorizontalM,
    paddingTop: tokens.spacingVerticalM,
    borderTop: `${tokens.strokeWidthThin} solid var(--color-line)`,
    "@media (max-width: 600px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
  whyLabel: sectionLabel,
  whyValue: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
  },
  scoreRow: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2fr) 40px",
    gap: tokens.spacingHorizontalS,
    alignItems: "center",
  },
  agents: {
    display: "flex",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalXS,
  },
  citations: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    margin: 0,
    paddingLeft: tokens.spacingHorizontalXL,
  },
  citationSource: {
    color: "var(--color-ink-tertiary)",
  },
});

export type FeedbackVerb = "agree" | "neutral" | "disagree";

export function FeedbackTrio({
  label = "Was this useful?",
  value,
  onChange,
}: {
  label?: string;
  value?: FeedbackVerb | null;
  onChange?: (value: FeedbackVerb) => void;
}) {
  const styles = useStyles();
  const [localValue, setLocalValue] = useState<FeedbackVerb | null>(null);
  const selected = value === undefined ? localValue : value;
  const choose = (next: FeedbackVerb) => {
    setLocalValue(next);
    onChange?.(next);
  };

  return (
    <div className={styles.trio} role="group" aria-label={label}>
      {label ? <span className={styles.label}>{label}</span> : null}
      <ToggleButton
        size="small"
        shape="circular"
        appearance="subtle"
        icon={<Checkmark16Regular />}
        checked={selected === "agree"}
        onClick={() => choose("agree")}
      >
        Agree
      </ToggleButton>
      <ToggleButton
        size="small"
        shape="circular"
        appearance="subtle"
        icon={<Subtract16Regular />}
        checked={selected === "neutral"}
        onClick={() => choose("neutral")}
      >
        Neutral
      </ToggleButton>
      <ToggleButton
        size="small"
        shape="circular"
        appearance="subtle"
        icon={<Dismiss16Regular />}
        checked={selected === "disagree"}
        onClick={() => choose("disagree")}
      >
        Disagree
      </ToggleButton>
    </div>
  );
}

export type DecisionAction = "confirm" | "override" | "flag";

export function ConfirmOverrideFlag({
  onAction,
}: {
  onAction?: (action: DecisionAction) => void;
}) {
  const styles = useStyles();
  return (
    <div
      className={styles.decisionActions}
      role="group"
      aria-label="Human review actions"
    >
      <Button
        appearance="secondary"
        size="small"
        icon={<Checkmark16Regular />}
        onClick={() => onAction?.("confirm")}
      >
        Accept suggestion
      </Button>
      <Button
        appearance="secondary"
        size="small"
        icon={<Edit16Regular />}
        onClick={() => onAction?.("override")}
      >
        Override suggestion
      </Button>
      <Button
        appearance="subtle"
        size="small"
        icon={<Flag16Regular />}
        onClick={() => onAction?.("flag")}
      >
        Flag for review
      </Button>
    </div>
  );
}

export type WhyExplainCitation = {
  id: string;
  label: ReactNode;
  source: ReactNode;
};

export function WhyExplain({
  dataState = "ready",
  dataStateDetails,
  agents,
  criticState,
  citations,
  scoreBreakdown,
}: {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  agents: string[];
  criticState: "pass" | "flag";
  citations: WhyExplainCitation[];
  scoreBreakdown?: Array<{ label: string; value: number }>;
}) {
  const styles = useStyles();

  return (
    <Accordion collapsible className={styles.why}>
      <AccordionItem value="why">
        <AccordionHeader expandIconPosition="start" icon={<Info16Regular />}>
          Why this output?
        </AccordionHeader>
        <AccordionPanel>
          <DataStateView status={dataState} {...dataStateDetails}>
            <div className={styles.whyPanel}>
              {scoreBreakdown ? (
                <div className={styles.whyRow}>
                  <div className={styles.whyLabel}>Why this score</div>
                  <div className={styles.whyValue}>
                    {scoreBreakdown.map((item) => (
                      <div className={styles.scoreRow} key={item.label}>
                        <span>{item.label}</span>
                        <ProgressBar
                          value={item.value / 100}
                          thickness="medium"
                          color="brand"
                          aria-label={`${item.label} ${item.value}%`}
                        />
                        <span>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
              <div className={styles.whyRow}>
                <div className={styles.whyLabel}>Agents</div>
                <div className={mergeClasses(styles.whyValue, styles.agents)}>
                  {agents.map((agent) => (
                    <AgentIdChip id={agent} key={agent} />
                  ))}
                </div>
              </div>
              <div className={styles.whyRow}>
                <div className={styles.whyLabel}>Critic check</div>
                <div className={styles.whyValue}>
                  <Badge
                    appearance="tint"
                    color={criticState === "pass" ? "success" : "warning"}
                  >
                    {criticState === "pass"
                      ? "Pass · citations resolvable"
                      : "Flagged for review"}
                  </Badge>
                </div>
              </div>
              <div className={styles.whyRow}>
                <div className={styles.whyLabel}>Citations</div>
                <ol className={styles.citations}>
                  {citations.map((citation) => (
                    <li key={citation.id}>
                      {citation.label}{" "}
                      <span className={styles.citationSource}>
                        · {citation.source}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </DataStateView>
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
