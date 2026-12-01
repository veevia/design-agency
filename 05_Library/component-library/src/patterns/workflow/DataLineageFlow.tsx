"use client";

import {
  Badge,
  Button,
  Caption1,
  Card,
  makeStyles,
  tokens,
  Title2,
  Title3,
  useId,
} from "@fluentui/react-components";
import { ArrowRight20Regular } from "@fluentui/react-icons";
import type { ReactNode } from "react";
import { sourceReadinessStatus, statusBadgeColor } from "../../components/status/statusVocabulary";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../../components/feedback/DataStateView";

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalL,
  },
  header: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
    maxWidth: "72ch",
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
    display: "grid",
    gridAutoFlow: "column",
    gridAutoColumns: "minmax(220px, 280px)",
    alignItems: "start",
    gap: tokens.spacingHorizontalXXXL,
    width: "max-content",
  },
  column: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
  },
  arrow: {
    position: "absolute",
    top: "10px",
    right: "-26px",
    color: "var(--color-ink-tertiary)",
  },
  columnTitle: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalS,
  },
  nodes: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
  },
  node: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingHorizontalM,
    boxShadow: "none",
  },
  nodeHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalS,
  },
  nodeTitle: {
    margin: 0,
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
  },
  fields: {
    display: "flex",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalXXS,
  },
  note: {
    color: "var(--color-ink-tertiary)",
  },
});

export type DataLineageNode = {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  state?: "ready" | "partial" | "missing";
  fields?: string[];
  count?: ReactNode;
  detail?: ReactNode;
};

export type DataLineageColumn = {
  id: string;
  title: ReactNode;
  kind: ReactNode;
  nodes: DataLineageNode[];
};

export type DataLineageFlowProps = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  title?: ReactNode;
  description?: ReactNode;
  columns: DataLineageColumn[];
  onInspect?: (node: DataLineageNode) => void;
};

export function DataLineageFlow({
  dataState = "ready",
  dataStateDetails,
  title = "How the data becomes a decision",
  description,
  columns,
  onInspect,
}: DataLineageFlowProps) {
  const styles = useStyles();
  const uid = useId("data-lineage-");

  return (
    <section className={styles.root} aria-label={typeof title === "string" ? title : "Data lineage"}>
      <header className={styles.header}>
        <Title2 as="h2">{title}</Title2>
        {description ? <p className={styles.description}>{description}</p> : null}
      </header>
      <DataStateView status={dataState} {...dataStateDetails}>
        <div
          className={styles.scroller}
          role="region"
          aria-label={`${typeof title === "string" ? title : "Data lineage"} flow`}
          tabIndex={0}
        >
          <div className={styles.flow}>
            {columns.map((column, columnIndex) => (
              <section className={styles.column} key={column.id} aria-labelledby={`${uid}-${column.id}-title`}>
                <div className={styles.columnTitle}>
                  <Title3 as="h3" id={`${uid}-${column.id}-title`}>
                    {column.title}
                  </Title3>
                  <Badge appearance="tint" color="subtle" size="small">
                    {column.kind}
                  </Badge>
                </div>
                {columnIndex < columns.length - 1 ? (
                  <ArrowRight20Regular className={styles.arrow} aria-hidden />
                ) : null}
                <div className={styles.nodes}>
                  {column.nodes.map((node) => (
                    <Card className={styles.node} appearance="outline" key={node.id}>
                      <div className={styles.nodeHeader}>
                        <div>
                          <h4 className={styles.nodeTitle} id={`${uid}-${node.id}-title`}>
                            {node.title}
                          </h4>
                          {node.subtitle ? (
                            <Caption1 className={styles.note}>{node.subtitle}</Caption1>
                          ) : null}
                        </div>
                        {node.state ? (
                          <Badge
                            appearance="tint"
                            color={statusBadgeColor[sourceReadinessStatus[node.state].tone]}
                            size="small"
                          >
                            {sourceReadinessStatus[node.state].label}
                          </Badge>
                        ) : null}
                      </div>
                      {node.count ? <strong>{node.count}</strong> : null}
                      {node.fields?.length ? (
                        <div className={styles.fields}>
                          {node.fields.map((field) => (
                            <Badge appearance="outline" key={field} size="small">
                              {field}
                            </Badge>
                          ))}
                        </div>
                      ) : null}
                      {node.detail ? <Caption1>{node.detail}</Caption1> : null}
                      {onInspect ? (
                        <Button
                          appearance="transparent"
                          size="small"
                          id={`${uid}-${node.id}-inspect`}
                          aria-labelledby={`${uid}-${node.id}-inspect ${uid}-${node.id}-title`}
                          onClick={() => onInspect(node)}
                        >
                          Inspect
                        </Button>
                      ) : null}
                    </Card>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </DataStateView>
    </section>
  );
}
