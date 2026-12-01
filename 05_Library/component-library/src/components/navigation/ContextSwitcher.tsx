"use client";

import {
  Avatar,
  Badge,
  Button,
  makeStyles,
  Menu,
  MenuItemRadio,
  MenuList,
  MenuPopover,
  MenuTrigger,
  mergeClasses,
  tokens,
} from "@fluentui/react-components";
import { ChevronDown20Regular } from "@fluentui/react-icons";
import type { ReactElement, ReactNode } from "react";

const useStyles = makeStyles({
  trigger: {
    justifyContent: "space-between",
    minWidth: "160px",
    maxWidth: "min(360px, 100%)",
  },
  triggerWide: {
    minWidth: "min(240px, 100%)",
  },
  triggerBody: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
    minWidth: 0,
    textAlign: "left",
  },
  triggerLabel: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  triggerMeta: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
  },
  // Fluent caps a menu at 300 px; context options carry a description and badges.
  popover: {
    maxWidth: "min(360px, calc(100vw - 16px))",
  },
  item: {
    minWidth: "min(320px, calc(100vw - 32px))",
  },
  itemBody: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingHorizontalM,
    alignItems: "center",
    minWidth: 0,
  },
  itemBodyAvatar: {
    gridTemplateColumns: "32px minmax(0, 1fr)",
  },
  itemCopy: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
    minWidth: 0,
  },
  itemHeading: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  itemDescription: {
    maxWidth: "260px",
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
  },
});

const selectionGroup = "context";

export type ContextSwitcherOption = {
  id: string;
  label: string;
  /** Shorter trigger label when the full label is long. */
  shortLabel?: string;
  description?: ReactNode;
  /** Secondary line under the trigger label for the selected option. */
  meta?: ReactNode;
  badges?: ReactNode[];
  icon?: ReactElement;
  initials?: string;
  disabled?: boolean;
};

export type ContextSwitcherProps = {
  options: ContextSwitcherOption[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  /** Trigger text when `value` matches no option, for example before a first choice. */
  placeholder: string;
  /** `icon` shows each option's icon; `avatar` shows a person or role avatar. */
  media?: "icon" | "avatar";
  compact?: boolean;
};

/**
 * One Menu-based switcher for any "which context am I in" choice: hub, role,
 * workspace or plant. HubSwitcher and RoleSwitcher are presets of it.
 */
export function ContextSwitcher({
  options,
  value,
  onChange,
  ariaLabel,
  placeholder,
  media = "icon",
  compact = false,
}: ContextSwitcherProps) {
  const styles = useStyles();
  const avatar = media === "avatar";
  const current = options.find((option) => option.id === value);

  return (
    <Menu
      checkedValues={{ [selectionGroup]: current ? [current.id] : [] }}
      onCheckedValueChange={(_, data) => {
        const next = data.checkedItems[0];
        if (next && next !== value) onChange(next);
      }}
    >
      <MenuTrigger disableButtonEnhancement>
        <Button
          className={
            compact ? undefined : mergeClasses(styles.trigger, avatar && styles.triggerWide)
          }
          appearance="transparent"
          aria-label={
            compact ? `${ariaLabel}: ${current?.label ?? placeholder}` : undefined
          }
          title={ariaLabel}
          icon={compact ? current?.icon : <ChevronDown20Regular />}
          iconPosition="after"
          size="small"
        >
          {compact ? null : (
            <>
              {avatar ? (
                <Avatar
                  name={current?.label}
                  initials={current?.initials}
                  icon={current?.icon}
                  size={28}
                  aria-hidden
                />
              ) : null}
              <span className={styles.triggerBody}>
                <span className={styles.triggerLabel}>
                  {current?.shortLabel ?? current?.label ?? placeholder}
                </span>
                {current?.meta ? (
                  <span className={styles.triggerMeta}>{current.meta}</span>
                ) : null}
              </span>
            </>
          )}
        </Button>
      </MenuTrigger>
      <MenuPopover className={styles.popover}>
        <MenuList aria-label={ariaLabel}>
          {options.map((option) => (
            <MenuItemRadio
              className={styles.item}
              key={option.id}
              name={selectionGroup}
              value={option.id}
              disabled={option.disabled}
              icon={avatar ? undefined : option.icon}
            >
              <span className={mergeClasses(styles.itemBody, avatar && styles.itemBodyAvatar)}>
                {avatar ? (
                  <Avatar
                    name={option.label}
                    initials={option.initials}
                    icon={option.icon}
                    size={32}
                    aria-hidden
                  />
                ) : null}
                <span className={styles.itemCopy}>
                  <span className={styles.itemHeading}>
                    <strong>{option.label}</strong>
                    {option.badges}
                  </span>
                  {option.description ? (
                    <span className={styles.itemDescription}>{option.description}</span>
                  ) : null}
                </span>
              </span>
            </MenuItemRadio>
          ))}
        </MenuList>
      </MenuPopover>
    </Menu>
  );
}

export function ContextBadge({ children }: { children: ReactNode }) {
  return (
    <Badge appearance="tint" color="subtle" size="small">
      {children}
    </Badge>
  );
}
