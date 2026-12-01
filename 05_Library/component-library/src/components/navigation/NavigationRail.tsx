"use client";

import {
  Button,
  makeStyles,
  mergeClasses,
  tokens,
} from "@fluentui/react-components";
import { ChevronDown16Regular, ChevronUp16Regular } from "@fluentui/react-icons";
import { useState, type ReactNode } from "react";
import { sectionLabel, visuallyHidden } from "../../foundations/style-recipes";

const useStyles = makeStyles({
  rail: {
    display: "flex",
    height: "100%",
    minWidth: 0,
    flexDirection: "column",
    background: "var(--color-surface-muted)",
    borderRight: `${tokens.strokeWidthThin} solid var(--color-line-soft)`,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalXS,
    flexShrink: 0,
    minHeight: "56px",
    paddingLeft: tokens.spacingHorizontalMNudge,
    paddingRight: tokens.spacingHorizontalS,
  },
  compactHeader: {
    justifyContent: "center",
    paddingInline: 0,
  },
  headerBrand: {
    minWidth: 0,
    flex: "1 1 auto",
    overflow: "hidden",
  },
  sections: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
    overflowY: "auto",
    overflowX: "hidden",
    paddingTop: tokens.spacingVerticalXS,
    paddingBottom: tokens.spacingVerticalM,
    paddingInline: tokens.spacingHorizontalS,
  },
  compactSections: {
    gap: tokens.spacingVerticalXS,
    paddingInline: tokens.spacingHorizontalXS,
  },
  section: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
  },
  sectionTitle: {
    ...sectionLabel,
    paddingInline: tokens.spacingHorizontalMNudge,
    paddingBottom: tokens.spacingVerticalXXS,
  },
  item: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "20px minmax(0, 1fr) auto",
    alignItems: "center",
    gap: tokens.spacingHorizontalMNudge,
    width: "100%",
    minHeight: "44px",
    paddingInline: tokens.spacingHorizontalMNudge,
    border: 0,
    borderRadius: tokens.borderRadiusMedium,
    background: "transparent",
    color: "var(--color-ink-secondary)",
    fontFamily: "inherit",
    textAlign: "left",
    cursor: "pointer",
  },
  itemNoIcon: {
    gridTemplateColumns: "minmax(0, 1fr) auto",
  },
  // DESIGN.md Navigation and tabs: hover fills Hairline (#F0F0F0) with Ink text.
  itemHover: {
    ":hover": {
      background: "var(--color-line-soft)",
      color: "var(--color-ink)",
    },
  },
  // Active destination fills Divider Grey with Ink text; the 3 x 24 px
  // accent bar is rendered on the row wrapper flush with the rail's left edge.
  rowWrap: {
    position: "relative",
  },
  activeBar: {
    position: "absolute",
    left: "-8px",
    top: "calc(50% - 12px)",
    width: "3px",
    height: "24px",
    background: "var(--color-accent)",
    pointerEvents: "none",
  },
  childActiveBar: {
    height: "20px",
    top: "calc(50% - 10px)",
  },
  itemActive: {
    background: "var(--color-line)",
    color: "var(--color-ink)",
  },
  groupActive: {
    color: "var(--color-ink)",
  },
  // Compact 80 px rail tile: 72 px wide inside 4 px rail gutters so two-word
  // captions such as "Water efficiency" wrap at the space, never mid-word.
  compactItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacingVerticalXXS,
    width: "100%",
    minWidth: 0,
    minHeight: "48px",
    marginInline: 0,
    paddingBlock: tokens.spacingVerticalSNudge,
    paddingInline: 0,
    textAlign: "center",
  },
  compactActiveBar: {
    left: `calc(-1 * ${tokens.spacingHorizontalXS})`,
  },
  compactTop: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacingHorizontalXXS,
  },
  compactCount: {
    color: "var(--color-ink-muted)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightBase200,
    fontVariantNumeric: "tabular-nums",
  },
  compactCaption: {
    maxWidth: "100%",
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightRegular,
    lineHeight: tokens.lineHeightBase200,
    whiteSpace: "normal",
    overflowWrap: "normal",
    wordBreak: "normal",
  },
  compactCaptionActive: {
    color: "var(--color-ink)",
    fontWeight: tokens.fontWeightSemibold,
  },
  icon: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  iconActive: {
    color: "var(--color-error-ink)",
  },
  label: {
    overflow: "hidden",
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightMedium,
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  labelActive: {
    fontWeight: tokens.fontWeightSemibold,
  },
  subLabel: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightMedium,
  },
  countPill: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "20px",
    height: "20px",
    paddingInline: tokens.spacingHorizontalSNudge,
    borderRadius: tokens.borderRadiusCircular,
    background: "var(--color-surface-sunken)",
    color: "var(--color-ink-muted)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightBase200,
    fontVariantNumeric: "tabular-nums",
  },
  hidden: {
    display: "none",
  },
  srOnly: visuallyHidden,
  disabledItem: {
    color: "var(--color-ink-tertiary)",
    cursor: "not-allowed",
  },
  trailing: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  chevron: {
    display: "inline-flex",
    color: "var(--color-ink-tertiary)",
  },
  children: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
    margin: 0,
    padding: 0,
    paddingTop: tokens.spacingVerticalXXS,
    listStyle: "none",
  },
  childItem: {
    minHeight: "40px",
    paddingLeft: tokens.spacingHorizontalXXXL,
    color: "var(--color-ink-muted)",
    "@media (max-width: 719px), (pointer: coarse)": {
      minHeight: "44px",
    },
  },
  footerUtility: {
    marginTop: "auto",
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
    paddingInline: tokens.spacingHorizontalS,
    paddingBottom: tokens.spacingVerticalS,
  },
  compactFooterUtility: {
    paddingInline: tokens.spacingHorizontalXS,
  },
  expandBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    minHeight: "48px",
    borderTop: `${tokens.strokeWidthThin} solid var(--color-line-soft)`,
  },
});

export type NavigationRailChild = {
  id: string;
  label: string;
  /** Short label shown underneath the icon in the 80 px collapsed rail. */
  shortLabel?: string;
  icon?: ReactNode;
  count?: number;
  active?: boolean;
  disabled?: boolean;
  onSelect?: (id: string) => void;
};

export type NavigationRailItem = {
  id: string;
  label: string;
  /** Short label shown underneath the icon in the 80 px collapsed rail. */
  shortLabel?: string;
  section: string;
  icon?: ReactNode;
  count?: number;
  active?: boolean;
  disabled?: boolean;
  /** Keeps child destinations permanently visible without a collapse chevron. */
  alwaysExpanded?: boolean;
  onSelect?: (id: string) => void;
  /**
   * Nested destinations. The group opens when it or a child is active; a
   * manual open or close holds until the active page changes.
   */
  children?: NavigationRailChild[];
};

export type NavigationRailSection = {
  id: string;
  label: string;
};

export function NavigationRail({
  sections,
  items,
  footerItems,
  compact = false,
  headerBrand,
  compactBrand,
  headerAction,
  expandAction,
  ariaLabel = "Workspace navigation",
}: {
  sections: NavigationRailSection[];
  items: NavigationRailItem[];
  /** Pinned utility items at the rail's foot, such as "Data configuration". */
  footerItems?: NavigationRailItem[];
  compact?: boolean;
  headerBrand?: ReactNode;
  compactBrand?: ReactNode;
  headerAction?: ReactNode;
  /** Bottom expand button shown in the 80 px collapsed rail footer. */
  expandAction?: ReactNode;
  ariaLabel?: string;
}) {
  const styles = useStyles();
  const [toggled, setToggled] = useState<Record<string, { open: boolean; activeKey: string }>>(
    {},
  );
  const activeKeyOf = (item: NavigationRailItem) =>
    item.active ? item.id : (item.children?.find((child) => child.active)?.id ?? "");
  const isOpen = (item: NavigationRailItem) => {
    if (item.alwaysExpanded) return true;
    const activeKey = activeKeyOf(item);
    const manual = toggled[item.id];
    return manual && manual.activeKey === activeKey ? manual.open : activeKey !== "";
  };

  const renderCompactTile = (entry: {
    id: string;
    label: string;
    shortLabel?: string;
    icon?: ReactNode;
    count?: number;
    active?: boolean;
    disabled?: boolean;
    onSelect?: (id: string) => void;
  }) => (
    <div key={entry.id} className={styles.rowWrap}>
      {entry.active ? (
        <span
          className={mergeClasses(styles.activeBar, styles.compactActiveBar)}
          aria-hidden
        />
      ) : null}
      <Button
        className={mergeClasses(
          styles.item,
          styles.compactItem,
          !entry.disabled && styles.itemHover,
          entry.active && styles.itemActive,
          entry.disabled && styles.disabledItem,
        )}
        appearance="transparent"
        aria-current={entry.active ? "page" : undefined}
        title={entry.label}
        disabled={entry.disabled}
        disabledFocusable={entry.disabled}
        onClick={() => entry.onSelect?.(entry.id)}
      >
        <span className={styles.compactTop}>
          <span className={mergeClasses(styles.icon, entry.active && styles.iconActive)} aria-hidden>
            {entry.icon}
          </span>
          {!entry.shortLabel ? (
            <span className={styles.srOnly}>{entry.label} </span>
          ) : null}
          {entry.count !== undefined ? (
            <span className={styles.compactCount}>{entry.count}</span>
          ) : null}
        </span>
        {entry.shortLabel ? (
          <span
            className={mergeClasses(
              styles.compactCaption,
              entry.active && styles.compactCaptionActive,
            )}
          >
            {entry.shortLabel}
          </span>
        ) : null}
      </Button>
    </div>
  );

  const showHeader = compact
    ? Boolean(compactBrand || (!expandAction && headerAction))
    : Boolean(headerBrand || headerAction);

  return (
    <nav className={styles.rail} aria-label={ariaLabel}>
      {showHeader ? (
        <div className={mergeClasses(styles.header, compact && styles.compactHeader)}>
          {compact ? (
            compactBrand ?? headerAction
          ) : (
            <>
              {headerBrand ? <div className={styles.headerBrand}>{headerBrand}</div> : null}
              {headerAction}
            </>
          )}
        </div>
      ) : null}

      <div className={mergeClasses(styles.sections, compact && styles.compactSections)}>
        {sections.map((section) => {
          const sectionItems = items.filter((item) => item.section === section.id);
          if (sectionItems.length === 0) return null;
          return (
            <div className={styles.section} key={section.id}>
              {!compact && section.label ? (
                <div className={styles.sectionTitle}>{section.label}</div>
              ) : null}
              {sectionItems.map((item) => {
                // In 80 px compact mode, groups whose children carry icons/shortLabels
                // flatten directly into compact leaf tiles.
                if (compact) {
                  const hasIconChildren = Boolean(
                    item.children?.some((child) => child.icon || child.shortLabel),
                  );
                  if (hasIconChildren && item.children) {
                    return item.children.map((child) => renderCompactTile(child));
                  }
                  return renderCompactTile(item);
                }

                const hasChildren = Boolean(item.children?.length);
                const collapsible = hasChildren && !item.alwaysExpanded;
                const open = hasChildren && isOpen(item);
                const childActive = Boolean(item.children?.some((child) => child.active));

                return (
                  <div key={item.id}>
                    <div className={styles.rowWrap}>
                      {item.active ? <span className={styles.activeBar} aria-hidden /> : null}
                      <Button
                        className={mergeClasses(
                          styles.item,
                          !item.icon && styles.itemNoIcon,
                          !item.disabled && styles.itemHover,
                          item.active && styles.itemActive,
                          !item.active && childActive && styles.groupActive,
                          item.disabled && styles.disabledItem,
                        )}
                        appearance="transparent"
                        aria-current={item.active ? "page" : undefined}
                        aria-expanded={collapsible ? open : undefined}
                        disabled={item.disabled}
                        disabledFocusable={item.disabled}
                        onClick={() => {
                          if (collapsible) {
                            setToggled((state) => ({
                              ...state,
                              [item.id]: { open: !open, activeKey: activeKeyOf(item) },
                            }));
                          }
                          item.onSelect?.(item.id);
                        }}
                      >
                        {item.icon ? (
                          <span
                            className={mergeClasses(
                              styles.icon,
                              item.active && styles.iconActive,
                            )}
                            aria-hidden
                          >
                            {item.icon}
                          </span>
                        ) : null}
                        <span
                          className={mergeClasses(
                            styles.label,
                            (item.active || childActive) && styles.labelActive,
                          )}
                        >
                          {item.label}
                        </span>
                        {item.count !== undefined || collapsible ? (
                          <span className={styles.trailing}>
                            {item.count !== undefined ? (
                              <span className={styles.countPill}>{item.count}</span>
                            ) : null}
                            {collapsible ? (
                              <span className={styles.chevron} aria-hidden>
                                {open ? <ChevronUp16Regular /> : <ChevronDown16Regular />}
                              </span>
                            ) : null}
                          </span>
                        ) : null}
                      </Button>
                    </div>
                    {open ? (
                      <ul className={styles.children} aria-label={`${item.label} pages`}>
                        {item.children?.map((child) => (
                          <li key={child.id} className={styles.rowWrap}>
                            {child.active ? (
                              <span
                                className={mergeClasses(styles.activeBar, styles.childActiveBar)}
                                aria-hidden
                              />
                            ) : null}
                            <Button
                              className={mergeClasses(
                                styles.item,
                                styles.childItem,
                                !child.icon && styles.itemNoIcon,
                                !child.disabled && styles.itemHover,
                                child.active && styles.itemActive,
                                child.disabled && styles.disabledItem,
                              )}
                              appearance="transparent"
                              aria-current={child.active ? "page" : undefined}
                              disabled={child.disabled}
                              disabledFocusable={child.disabled}
                              onClick={() => child.onSelect?.(child.id)}
                            >
                              {child.icon ? (
                                <span
                                  className={mergeClasses(
                                    styles.icon,
                                    child.active && styles.iconActive,
                                  )}
                                  aria-hidden
                                >
                                  {child.icon}
                                </span>
                              ) : null}
                              <span
                                className={mergeClasses(
                                  styles.label,
                                  styles.subLabel,
                                  child.active && styles.labelActive,
                                )}
                              >
                                {child.label}
                              </span>
                              {child.count !== undefined ? (
                                <span className={styles.countPill}>{child.count}</span>
                              ) : null}
                            </Button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {footerItems && footerItems.length > 0 ? (
        <div
          className={mergeClasses(
            styles.footerUtility,
            compact && styles.compactFooterUtility,
          )}
        >
          {footerItems.map((item) =>
            compact ? (
              renderCompactTile(item)
            ) : (
              <div key={item.id} className={styles.rowWrap}>
                {item.active ? <span className={styles.activeBar} aria-hidden /> : null}
                <Button
                  className={mergeClasses(
                    styles.item,
                    !item.icon && styles.itemNoIcon,
                    !item.disabled && styles.itemHover,
                    item.active && styles.itemActive,
                    item.disabled && styles.disabledItem,
                  )}
                  appearance="transparent"
                  aria-current={item.active ? "page" : undefined}
                  disabled={item.disabled}
                  disabledFocusable={item.disabled}
                  onClick={() => item.onSelect?.(item.id)}
                >
                  {item.icon ? (
                    <span
                      className={mergeClasses(styles.icon, item.active && styles.iconActive)}
                      aria-hidden
                    >
                      {item.icon}
                    </span>
                  ) : null}
                  <span className={mergeClasses(styles.label, item.active && styles.labelActive)}>
                    {item.label}
                  </span>
                </Button>
              </div>
            ),
          )}
        </div>
      ) : null}

      {compact && expandAction ? (
        <div className={styles.expandBar}>{expandAction}</div>
      ) : null}
    </nav>
  );
}
