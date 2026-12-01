"use client";

import {
  Badge,
  Button,
  Caption1,
  Card,
  makeStyles,
  mergeClasses,
  tokens,
  Title3,
  useId,
} from "@fluentui/react-components";
import { ArrowRight20Regular } from "@fluentui/react-icons";
import type { ReactNode } from "react";
import { StatusBadge } from "../../components/status/StatusBadge";
import {
  evidenceStatus,
  statusBadgeColor,
  type EvidenceReadingState,
} from "../../components/status/statusVocabulary";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../../components/feedback/DataStateView";
import { visuallyHidden } from "../../foundations/style-recipes";

const useStyles = makeStyles({
  srOnly: visuallyHidden,
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
    minWidth: 0,
  },
  header: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
  },
  description: {
    margin: 0,
    color: "var(--color-ink-secondary)",
  },
  scroller: {
    maxWidth: "100%",
    overflowX: "auto",
    paddingBottom: tokens.spacingVerticalS,
  },
  flow: {
    display: "flex",
    alignItems: "stretch",
    gap: tokens.spacingHorizontalS,
    width: "max-content",
    margin: 0,
    padding: 0,
    listStyleType: "none",
  },
  item: {
    display: "grid",
    gridTemplateColumns: "minmax(220px, 260px) 24px",
    gap: tokens.spacingHorizontalS,
    alignItems: "center",
  },
  card: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    height: "100%",
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingHorizontalL,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    boxShadow: "none",
  },
  selected: {
    border: `${tokens.strokeWidthThin} solid var(--color-primary)`,
  },
  cardHeader: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXS,
  },
  titleRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalS,
  },
  summary: {
    margin: 0,
    color: "var(--color-ink-secondary)",
  },
  coverage: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXS,
    margin: 0,
    padding: 0,
    listStyleType: "none",
  },
  coverageItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalS,
  },
  note: {
    color: "var(--color-ink-tertiary)",
  },
  arrow: {
    color: "var(--color-ink-tertiary)",
  },
});

export type ProcessStageSource = {
  id: string;
  label: ReactNode;
  state?: EvidenceReadingState;
  detail?: ReactNode;
};

export type ProcessStage = {
  id: string;
  title: ReactNode;
  entity?: ReactNode;
  summary: ReactNode;
  status: EvidenceReadingState;
  note?: ReactNode;
  sources: ProcessStageSource[];
};

export type ProcessStageFlowProps = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  title?: ReactNode;
  description?: ReactNode;
  stages: ProcessStage[];
  selectedId?: string;
  onSelect?: (stage: ProcessStage) => void;
};

export function ProcessStageFlow({
  dataState = "ready",
  dataStateDetails,
  title = "Process stages",
  description,
  stages,
  selectedId,
  onSelect,
}: ProcessStageFlowProps) {
  const styles = useStyles();
  const uid = useId("process-stage-");

  return (
    <section className={styles.root} aria-label={typeof title === "string" ? title : "Process stages"}>
      <header className={styles.header}>
        <Title3 as="h2">{title}</Title3>
        <span className={styles.srOnly} id={`${uid}-evidence`}>
          evidence
        </span>
        {description ? <p className={styles.description}>{description}</p> : null}
      </header>
      <DataStateView status={dataState} {...dataStateDetails}>
        <div
          className={styles.scroller}
          role="region"
          aria-label={`${typeof title === "string" ? title : "Process stage"} horizontal flow`}
          tabIndex={0}
        >
          <ol className={styles.flow}>
            {stages.map((stage, index) => (
              <li className={styles.item} key={stage.id}>
                <Card
                  className={mergeClasses(
                    styles.card,
                    selectedId === stage.id && styles.selected,
                  )}
                  appearance="outline"
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.titleRow}>
                      <Title3 as="h3" id={`${uid}-${stage.id}-title`}>
                        {stage.title}
                      </Title3>
                      <StatusBadge variant={evidenceStatus[stage.status].tone} dot>
                        {evidenceStatus[stage.status].label}
                      </StatusBadge>
                    </div>
                    {stage.entity ? <Caption1>{stage.entity}</Caption1> : null}
                    <p className={styles.summary}>{stage.summary}</p>
                  </div>
                  <ul className={styles.coverage} aria-labelledby={`${uid}-${stage.id}-title ${uid}-evidence`}>
                    {stage.sources.map((source) => (
                      <li className={styles.coverageItem} key={source.id}>
                        <span>
                          <strong>{source.label}</strong>
                          {source.detail ? (
                            <Caption1 as="p" className={styles.note}>
                              {source.detail}
                            </Caption1>
                          ) : null}
                        </span>
                        {source.state ? (
                          <Badge
                            appearance="tint"
                            color={statusBadgeColor[evidenceStatus[source.state].tone]}
                            size="small"
                          >
                            {evidenceStatus[source.state].label}
                          </Badge>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  {stage.note ? (
                    <Caption1 className={styles.note}>{stage.note}</Caption1>
                  ) : null}
                  {onSelect ? (
                    <Button
                      appearance="transparent"
                      size="small"
                      id={`${uid}-${stage.id}-open`}
                      aria-labelledby={`${uid}-${stage.id}-open ${uid}-${stage.id}-title`}
                      aria-current={selectedId === stage.id ? "true" : undefined}
                      onClick={() => onSelect(stage)}
                    >
                      Open stage
                    </Button>
                  ) : null}
                </Card>
                {index < stages.length - 1 ? (
                  <ArrowRight20Regular className={styles.arrow} aria-hidden />
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ol>
        </div>
      </DataStateView>
    </section>
  );
}
