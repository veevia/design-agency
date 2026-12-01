"use client";

import {
  Button,
  Caption1,
  Input,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  Dismiss20Regular,
  Search20Regular,
} from "@fluentui/react-icons";
import type { ReactNode } from "react";

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    paddingBlock: tokens.spacingVerticalM,
  },
  form: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
  },
  row: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  search: {
    flex: "1 1 320px",
    minWidth: "240px",
  },
  fields: {
    display: "flex",
    flex: "1 1 auto",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  actions: {
    display: "inline-flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    marginLeft: "auto",
  },
  result: {
    color: "var(--color-ink-tertiary)",
  },
});

export type QueueToolbarProps = {
  /** State tabs above the search row, usually CountTabs. */
  tabs?: ReactNode;
  query: string;
  onQueryChange: (value: string) => void;
  searchLabel?: string;
  searchPlaceholder?: string;
  fields?: ReactNode;
  filters?: ReactNode;
  actions?: ReactNode;
  resultLabel?: ReactNode;
  canClear?: boolean;
  onClear?: () => void;
};

export function QueueToolbar({
  tabs,
  query,
  onQueryChange,
  searchLabel = "Search queue",
  searchPlaceholder = "Search records",
  fields,
  filters,
  actions,
  resultLabel,
  canClear = Boolean(query),
  onClear,
}: QueueToolbarProps) {
  const styles = useStyles();

  return (
    <div className={styles.root}>
      {tabs}
    <form
      className={styles.form}
      role="search"
      aria-label={searchLabel}
      onSubmit={(event) => event.preventDefault()}
    >
      <div className={styles.row}>
        <Input
          className={styles.search}
          contentBefore={<Search20Regular aria-hidden />}
          aria-label={searchLabel}
          placeholder={searchPlaceholder}
          value={query}
          onChange={(_, data) => onQueryChange(data.value)}
        />
        {fields ? <div className={styles.fields}>{fields}</div> : null}
        <div className={styles.actions}>
          {onClear ? (
            <Button
              appearance="transparent"
              disabled={!canClear}
              icon={<Dismiss20Regular />}
              onClick={onClear}
            >
              Clear
            </Button>
          ) : null}
          {actions}
        </div>
      </div>
      {filters || resultLabel ? (
        <div className={styles.row}>
          {filters}
          {resultLabel ? (
            <Caption1 className={styles.result}>{resultLabel}</Caption1>
          ) : null}
        </div>
      ) : null}
    </form>
    </div>
  );
}
