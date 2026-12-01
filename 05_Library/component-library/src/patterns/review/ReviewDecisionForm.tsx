"use client";

import {
  Button,
  Card,
  makeStyles,
  Radio,
  RadioGroup,
  Textarea,
  tokens,
} from "@fluentui/react-components";
import { useState } from "react";
import { StateNotice } from "../../components/feedback/StateNotice";

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalL,
    maxWidth: "720px",
    padding: tokens.spacingHorizontalXL,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    boxShadow: "none",
  },
  choices: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
  },
  choice: {
    padding: tokens.spacingHorizontalM,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface)",
  },
  rationale: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXS,
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
  },
});

export type ReviewDecision = {
  id: string;
  label: string;
  description: string;
};

export type ReviewDecisionSubmission = {
  decision: string;
  rationale: string;
};

export function ReviewDecisionForm({
  decisions,
  onSubmit,
  requiredEvidence = [],
  busy = false,
}: {
  decisions: ReviewDecision[];
  onSubmit: (submission: ReviewDecisionSubmission) => void;
  requiredEvidence?: string[];
  busy?: boolean;
}) {
  const styles = useStyles();
  const [decision, setDecision] = useState("");
  const [rationale, setRationale] = useState("");
  const canSubmit = Boolean(decision && rationale.trim()) && !busy;

  return (
    <Card className={styles.root}>
      <StateNotice
        tone={canSubmit ? "info" : "warning"}
        title={canSubmit ? "Ready for your decision" : "Human decision required"}
        description={
          requiredEvidence.length
            ? `Review ${requiredEvidence.join(", ")} before committing.`
            : "Choose an outcome and record the evidence-based rationale."
        }
      />
      <RadioGroup
        aria-label="Decision"
        className={styles.choices}
        value={decision}
        onChange={(_, data) => setDecision(data.value)}
      >
        {decisions.map((choice) => (
          <label className={styles.choice} key={choice.id}>
            <Radio value={choice.id} label={choice.label} />
            <p>{choice.description}</p>
          </label>
        ))}
      </RadioGroup>
      <label className={styles.rationale}>
        <span>Rationale</span>
        <Textarea
          aria-label="Decision rationale"
          resize="vertical"
          placeholder="Record the evidence and trade-off behind this decision."
          value={rationale}
          onChange={(_, data) => setRationale(data.value)}
        />
      </label>
      <div className={styles.actions}>
        <Button
          appearance="primary"
          disabled={!canSubmit}
          onClick={() => onSubmit({ decision, rationale: rationale.trim() })}
        >
          Record decision
        </Button>
      </div>
    </Card>
  );
}
