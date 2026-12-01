"use client";

import {
  makeStyles,
  Tab,
  TabList,
  tokens,
  type TabListProps,
} from "@fluentui/react-components";
import type { ReactElement } from "react";
import { visuallyHidden } from "../../foundations/style-recipes";

const useStyles = makeStyles({
  list: {
    maxWidth: "100%",
    overflowX: "auto",
  },
  srOnly: visuallyHidden,
  count: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: tokens.spacingHorizontalSNudge,
    paddingInline: tokens.spacingHorizontalSNudge,
    minWidth: "20px",
    height: "20px",
    borderRadius: tokens.borderRadiusCircular,
    background: "var(--color-surface-sunken)",
    color: "var(--color-ink-muted)",
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    fontVariantNumeric: "tabular-nums",
    fontWeight: tokens.fontWeightSemibold,
    textAlign: "center",
  },
});

export type CountTab = {
  id: string;
  label: string;
  /** Items behind the tab; omit when the count is unknown. */
  count?: number;
  icon?: ReactElement;
  disabled?: boolean;
};

export type CountTabsProps = {
  tabs: CountTab[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  /** Singular noun for screen readers, e.g. "signal" reads "12 signals". */
  itemNoun?: string;
  size?: TabListProps["size"];
};

/** Feed, queue and case-state tabs that show how many items each holds. */
export function CountTabs({
  tabs,
  value,
  onChange,
  ariaLabel,
  itemNoun = "item",
  size = "medium",
}: CountTabsProps) {
  const styles = useStyles();
  return (
    <TabList
      className={styles.list}
      selectedValue={value}
      onTabSelect={(_, data) => onChange(String(data.value))}
      aria-label={ariaLabel}
      size={size}
    >
      {tabs.map((tab) => (
        <Tab key={tab.id} value={tab.id} icon={tab.icon} disabled={tab.disabled}>
          {tab.label}
          {tab.count !== undefined ? (
            <>
              <span className={styles.count} aria-hidden>
                {tab.count}
              </span>
              <span className={styles.srOnly}>
                ({tab.count} {tab.count === 1 ? itemNoun : `${itemNoun}s`})
              </span>
            </>
          ) : null}
        </Tab>
      ))}
    </TabList>
  );
}
