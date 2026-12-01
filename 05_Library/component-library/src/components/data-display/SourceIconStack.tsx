"use client";

import {
  makeStyles,
  tokens,
  Tooltip,
} from "@fluentui/react-components";
import type { ReactNode } from "react";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../feedback/DataStateView";

const useStyles = makeStyles({
  root: {
    display: "inline-flex",
    alignItems: "center",
  },
  item: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    placeItems: "center",
    width: "22px",
    height: "22px",
    marginLeft: "-4px",
    border: `2px solid var(--color-surface)`,
    borderRadius: tokens.borderRadiusSmall,
    background: "var(--color-surface)",
    color: "var(--color-ink-secondary)",
    overflow: "hidden",
    ":first-child": {
      marginLeft: 0,
    },
  },
});

export type SourceIconItem = {
  id: string;
  label: string;
  icon: ReactNode;
};

export type SourceIconStackProps = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  items: SourceIconItem[];
};

export function SourceIconStack({
  dataState = "ready",
  dataStateDetails,
  items,
}: SourceIconStackProps) {
  const styles = useStyles();

  return (
    <DataStateView status={dataState} variant="inline" {...dataStateDetails}>
      <span className={styles.root} role="group" aria-label={`${items.length} connected sources`}>
        {items.map((item) => (
          <Tooltip content={item.label} relationship="label" key={item.id}>
            <span className={styles.item} role="img" aria-label={item.label}>
              {item.icon}
            </span>
          </Tooltip>
        ))}
      </span>
    </DataStateView>
  );
}
