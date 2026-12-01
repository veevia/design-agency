"use client";

import {
  Button,
  Caption1,
  Input,
  makeStyles,
  Tab,
  TabList,
  tokens,
} from "@fluentui/react-components";
import {
  ChevronLeft20Regular,
  ChevronRight20Regular,
} from "@fluentui/react-icons";
import type { ReactNode } from "react";

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
  },
  row: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
  },
  period: {
    flex: "0 1 auto",
  },
  controls: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  date: {
    width: "156px",
  },
  dateLabel: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
  },
  summary: {
    color: "var(--color-ink-tertiary)",
  },
  actions: {
    display: "inline-flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
});

export type MonitorPeriodOption = {
  id: string;
  label: string;
};

export type MonitorToolbarProps = {
  periods: MonitorPeriodOption[];
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
  dateValue: string;
  onDateChange?: (value: string) => void;
  dateLabel?: string;
  onPrevious?: () => void;
  onNext?: () => void;
  canPrevious?: boolean;
  canNext?: boolean;
  summary?: ReactNode;
  leading?: ReactNode;
  actions?: ReactNode;
  ariaLabel?: string;
};

export function MonitorToolbar({
  periods,
  selectedPeriod,
  onPeriodChange,
  dateValue,
  onDateChange,
  dateLabel = "Monitor date",
  onPrevious,
  onNext,
  canPrevious = true,
  canNext = true,
  summary,
  leading,
  actions,
  ariaLabel = "Monitor controls",
}: MonitorToolbarProps) {
  const styles = useStyles();

  return (
    <section className={styles.root} aria-label={ariaLabel}>
      <div className={styles.row}>
        {leading}
        <TabList
          className={styles.period}
          selectedValue={selectedPeriod}
          aria-label="Period"
          onTabSelect={(_, data) => onPeriodChange(String(data.value))}
        >
          {periods.map((period) => (
            <Tab key={period.id} value={period.id}>
              {period.label}
            </Tab>
          ))}
        </TabList>
      </div>
      <div className={styles.row}>
        <div className={styles.controls}>
          <label className={styles.dateLabel}>
            <Caption1>{dateLabel}</Caption1>
            <Input
              className={styles.date}
              type="date"
              value={dateValue}
              aria-label={dateLabel}
              disabled={!onDateChange}
              onChange={(_, data) => onDateChange?.(data.value)}
            />
          </label>
          <Button
            aria-label={`Previous ${selectedPeriod}`}
            icon={<ChevronLeft20Regular />}
            disabled={!canPrevious || !onPrevious}
            onClick={onPrevious}
          />
          <Button
            aria-label={`Next ${selectedPeriod}`}
            icon={<ChevronRight20Regular />}
            disabled={!canNext || !onNext}
            onClick={onNext}
          />
        </div>
        <div className={styles.actions}>{actions}</div>
      </div>
      {summary ? <Caption1 className={styles.summary}>{summary}</Caption1> : null}
    </section>
  );
}
