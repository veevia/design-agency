"use client";

import {
  Button,
  makeStyles,
  mergeClasses,
  tokens,
} from "@fluentui/react-components";
import {
  Navigation24Regular,
  PanelLeftContract20Regular,
  PanelLeftExpand20Regular,
} from "@fluentui/react-icons";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { visuallyHidden } from "../../foundations/style-recipes";
import {
  NavigationRail,
  type NavigationRailItem,
  type NavigationRailSection,
} from "../navigation/NavigationRail";

const useStyles = makeStyles({
  shell: {
    position: "relative",
    display: "grid",
    minHeight: "100dvh",
    gridTemplateColumns: "300px minmax(0, 1fr)",
    gridTemplateRows: "56px minmax(0, 1fr)",
    background: "var(--color-canvas)",
    color: "var(--color-ink)",
  },
  compact: {
    gridTemplateColumns: "80px minmax(0, 1fr)",
  },
  // DESIGN.md Navigation and tabs: "Skip to main content" appears on focus 8 px
  // from the top and 16 px from the left: Card White, 2 px Ink border, 8 px corners.
  skipLink: {
    ...visuallyHidden,
    ":focus-visible": {
      position: "fixed",
      top: tokens.spacingVerticalS,
      left: tokens.spacingHorizontalL,
      zIndex: 100,
      width: "auto",
      height: "auto",
      margin: 0,
      padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
      overflow: "visible",
      clip: "auto",
      border: `${tokens.strokeWidthThick} solid var(--color-ink)`,
      borderRadius: tokens.borderRadiusMedium,
      background: "var(--color-surface)",
      color: "var(--color-ink)",
      fontSize: tokens.fontSizeBase300,
      fontWeight: tokens.fontWeightSemibold,
      textDecorationLine: "none",
      boxShadow: "none",
    },
  },
  // DESIGN.md Product shell: on desktop the rail spans full height (row 1 / -1)
  // and holds the lockup; the topbar occupies column 2 with 28 px side padding
  // and a Hairline bottom border.
  topbar: {
    gridColumn: 2,
    gridRow: 1,
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalL,
    minWidth: 0,
    paddingInline: "28px",
    borderBottom: `${tokens.strokeWidthThin} solid var(--color-line-soft)`,
    background: "var(--color-surface)",
    "@media (max-width: 900px)": {
      gridColumn: "1 / -1",
      paddingInline: tokens.spacingHorizontalXL,
    },
    "@media (max-width: 719px)": {
      paddingInline: tokens.spacingHorizontalL,
      gap: tokens.spacingHorizontalS,
    },
  },
  topbarFullWidth: {
    "@media (min-width: 901px)": {
      gridColumn: "1 / -1",
    },
  },
  mobileBrand: {
    display: "none",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    flexShrink: 1,
    minWidth: 0,
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    fontWeight: tokens.fontWeightSemibold,
    "@media (max-width: 900px)": {
      display: "inline-flex",
    },
  },
  desktopBrandWhenRailHidden: {
    display: "inline-flex",
  },
  topbarContent: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
    minWidth: 0,
    flex: 1,
    "& > *": {
      flex: "1 1 auto",
      minWidth: 0,
      maxWidth: "100%",
    },
  },
  topbarEnd: {
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
    gap: tokens.spacingHorizontalM,
    marginLeft: "auto",
  },
  body: {
    minWidth: 0,
    gridColumn: 2,
    gridRow: 2,
    overflow: "auto",
  },
  rail: {
    gridColumn: 1,
    gridRow: "1 / -1",
    minWidth: 0,
  },
  mobileMenu: {
    display: "none",
    "@media (max-width: 900px)": {
      display: "inline-flex",
    },
  },
  mobileShell: {
    "@media (max-width: 900px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
  // At 900 px and below the rail is an off-canvas drawer, closed until the
  // menu button opens it; only the open drawer floats.
  mobileRail: {
    "@media (max-width: 900px)": {
      position: "absolute",
      top: "56px",
      bottom: 0,
      left: 0,
      zIndex: 20,
      display: "none",
      width: "min(300px, calc(100vw - 16px))",
    },
  },
  drawerOpen: {
    "@media (max-width: 900px)": {
      display: "block",
      boxShadow: tokens.shadow16,
    },
  },
  // A desktop rail a person has hidden leaves no empty column behind.
  railHidden: {
    "@media (min-width: 901px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
  railHiddenRail: {
    "@media (min-width: 901px)": {
      display: "none",
    },
  },
  railHiddenBody: {
    "@media (min-width: 901px)": {
      gridColumn: 1,
    },
  },
  mobileBody: {
    "@media (max-width: 900px)": {
      gridColumn: 1,
    },
  },
});

export type WorkspaceShellProps = {
  /** Product lockup shown in the rail header on desktop and in the topbar on mobile. */
  brand: ReactNode;
  /** Optional mark-only lockup shown at the top of the 80 px collapsed rail. */
  compactBrand?: ReactNode;
  sections: NavigationRailSection[];
  items: NavigationRailItem[];
  /** Optional utility items pinned to the bottom of the rail, such as "Data configuration". */
  footerItems?: NavigationRailItem[];
  children: ReactNode;
  topbar?: ReactNode;
  topbarEnd?: ReactNode;
  /** The 80 px rail on desktop, a person's choice from the collapse button. */
  compact?: boolean;
  /** Shows the rail on desktop; false hides it and gives the content its column. */
  railOpen?: boolean;
  /** The desktop collapse/expand button in the rail, toggling `compact`. */
  onToggleRail?: () => void;
};

export function WorkspaceShell({
  brand,
  compactBrand,
  sections,
  items,
  footerItems,
  children,
  topbar,
  topbarEnd,
  compact = false,
  railOpen = true,
  onToggleRail,
}: WorkspaceShellProps) {
  const styles = useStyles();
  const railId = useId();
  const mainId = useId();
  const menuRef = useRef<HTMLButtonElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  // The drawer for 900 px and below; desktop shows the rail by `railOpen`.
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    railRef.current?.querySelector<HTMLElement>("a, button:not([disabled])")?.focus();
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setDrawerOpen(false);
      menuRef.current?.focus();
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [drawerOpen]);

  const wrapItem = (item: NavigationRailItem): NavigationRailItem => ({
    ...item,
    onSelect: item.onSelect
      ? (id: string) => {
          setDrawerOpen(false);
          item.onSelect?.(id);
        }
      : undefined,
    children: item.children?.map((child) => ({
      ...child,
      onSelect: child.onSelect
        ? (id: string) => {
            setDrawerOpen(false);
            child.onSelect?.(id);
          }
        : undefined,
    })),
  });

  const drawerItems = items.map(wrapItem);
  const drawerFooterItems = footerItems?.map(wrapItem);
  const effectiveCompact = compact && !drawerOpen;

  return (
    <div
      className={mergeClasses(
        styles.shell,
        styles.mobileShell,
        effectiveCompact && styles.compact,
        !railOpen && styles.railHidden,
      )}
    >
      <a className={styles.skipLink} href={`#${mainId}`}>
        Skip to main content
      </a>

      <header className={mergeClasses(styles.topbar, !railOpen && styles.topbarFullWidth)}>
        <Button
          ref={menuRef}
          className={styles.mobileMenu}
          appearance="transparent"
          icon={<Navigation24Regular />}
          aria-label={drawerOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={drawerOpen}
          aria-controls={railId}
          onClick={() => setDrawerOpen((open) => !open)}
        />
        <div
          className={mergeClasses(
            styles.mobileBrand,
            !railOpen && styles.desktopBrandWhenRailHidden,
          )}
        >
          {brand}
        </div>
        <div className={styles.topbarContent}>{topbar}</div>
        <div className={styles.topbarEnd}>{topbarEnd}</div>
      </header>

      {railOpen || drawerOpen ? (
        <div
          ref={railRef}
          id={railId}
          className={mergeClasses(
            styles.rail,
            styles.mobileRail,
            drawerOpen && styles.drawerOpen,
            !railOpen && styles.railHiddenRail,
          )}
        >
          <NavigationRail
            sections={sections}
            items={drawerItems}
            footerItems={drawerFooterItems}
            compact={effectiveCompact}
            headerBrand={!drawerOpen ? brand : undefined}
            compactBrand={compactBrand}
            headerAction={
              onToggleRail && !drawerOpen ? (
                <Button
                  appearance="transparent"
                  size="small"
                  icon={<PanelLeftContract20Regular />}
                  aria-label="Collapse navigation"
                  aria-expanded={!effectiveCompact}
                  onClick={onToggleRail}
                />
              ) : undefined
            }
            expandAction={
              onToggleRail && effectiveCompact ? (
                <Button
                  appearance="transparent"
                  size="small"
                  icon={<PanelLeftExpand20Regular />}
                  aria-label="Expand navigation"
                  aria-expanded={false}
                  onClick={onToggleRail}
                />
              ) : undefined
            }
          />
        </div>
      ) : null}

      <main
        id={mainId}
        className={mergeClasses(
          styles.body,
          styles.mobileBody,
          !railOpen && styles.railHiddenBody,
        )}
        onClick={drawerOpen ? () => setDrawerOpen(false) : undefined}
      >
        {children}
      </main>
    </div>
  );
}
