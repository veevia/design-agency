"use client";

import { Badge, makeStyles, tokens } from "@fluentui/react-components";
import {
  Beaker16Regular,
  ChatMultiple16Regular,
  Eye16Regular,
  Lightbulb16Regular,
  Sparkle16Regular,
} from "@fluentui/react-icons";
import type { ReactElement, ReactNode } from "react";
import {
  evidenceProvenanceStatus,
  statusBadgeColor,
  type EvidenceProvenance,
} from "./statusVocabulary";

const icons: Record<EvidenceProvenance, ReactElement> = {
  observed: <Eye16Regular />,
  reported: <ChatMultiple16Regular />,
  assumed: <Lightbulb16Regular />,
  simulated: <Beaker16Regular />,
  "ai-draft": <Sparkle16Regular />,
};

const useStyles = makeStyles({
  root: {
    display: "inline-flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalXS,
    maxWidth: "100%",
  },
  source: {
    minWidth: 0,
    overflowWrap: "anywhere",
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
  },
});

export type EvidenceTagProps = {
  provenance: EvidenceProvenance;
  /** Where the claim comes from, e.g. "Historian, 2 Nov" or "Supplier email". */
  source?: ReactNode;
};

/**
 * Marks how a value or claim is known. Use it beside metrics, findings and
 * citations so readers can tell observed evidence from reports, assumptions,
 * simulated data and AI drafts.
 */
export function EvidenceTag({ provenance, source }: EvidenceTagProps) {
  const styles = useStyles();
  const descriptor = evidenceProvenanceStatus[provenance];
  return (
    <span className={styles.root}>
      <Badge
        appearance="tint"
        color={statusBadgeColor[descriptor.tone]}
        shape="rounded"
        size="small"
        icon={icons[provenance]}
      >
        {descriptor.label}
      </Badge>
      {source ? <span className={styles.source}>{source}</span> : null}
    </span>
  );
}
