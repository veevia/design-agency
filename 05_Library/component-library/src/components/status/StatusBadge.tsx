"use client";

import {
  Badge,
  makeStyles,
  type BadgeProps,
} from "@fluentui/react-components";

// Status pills stay on one line; a container that cannot fit one wraps the
// pill below its neighbour instead of breaking the status words.
const useStyles = makeStyles({
  root: {
    flexShrink: 0,
    whiteSpace: "nowrap",
  },
});
import type { ReactNode } from "react";

export type StatusBadgeVariant =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "brand"
  | "user"
  | "ai";

const variantMap: Record<
  StatusBadgeVariant,
  { appearance: BadgeProps["appearance"]; color: BadgeProps["color"] }
> = {
  neutral: { appearance: "tint", color: "subtle" },
  success: { appearance: "tint", color: "success" },
  warning: { appearance: "tint", color: "warning" },
  danger: { appearance: "tint", color: "danger" },
  info: { appearance: "tint", color: "informative" },
  brand: { appearance: "tint", color: "brand" },
  user: { appearance: "tint", color: "important" },
  ai: { appearance: "tint", color: "brand" },
};

export type StatusBadgeProps = {
  variant?: StatusBadgeVariant;
  dot?: boolean;
  icon?: BadgeProps["icon"];
  /**
   * Text badge sizes only. Fluent's tiny and extra-small badges are dots with
   * 4 and 6 px text, too small to hold a status label.
   */
  size?: "small" | "medium" | "large";
  children: ReactNode;
};

export function StatusBadge({
  variant = "neutral",
  dot = false,
  icon,
  size = "small",
  children,
}: StatusBadgeProps) {
  const styles = useStyles();
  const config = variantMap[variant];
  const leadingIcon =
    icon ??
    (dot ? (
      <span
        aria-hidden
        style={{
          display: "inline-block",
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: "currentColor",
        }}
      />
    ) : undefined);

  return (
    <Badge
      className={styles.root}
      appearance={config.appearance}
      color={config.color}
      shape="rounded"
      size={size}
      icon={leadingIcon}
    >
      {children}
    </Badge>
  );
}
