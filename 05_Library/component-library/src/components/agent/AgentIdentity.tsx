"use client";

import {
  Badge,
  Button,
  makeStyles,
  Spinner,
  tokens,
  Tooltip,
} from "@fluentui/react-components";
import {
  Info16Regular,
  ShieldLock20Regular,
  Sparkle20Regular,
} from "@fluentui/react-icons";
import type { ReactNode } from "react";

const useStyles = makeStyles({
  chip: {
    display: "inline-flex",
    alignItems: "center",
    minHeight: "22px",
    padding: `2px ${tokens.spacingHorizontalXS}`,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusSmall,
    background: "var(--color-surface-sunken)",
    color: "var(--color-ink-secondary)",
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
    minHeight: "40px",
  },
  headerStart: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  brandMark: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "20px",
    height: "20px",
    color: "var(--color-primary)",
  },
  headerName: {
    fontWeight: tokens.fontWeightSemibold,
    color: "var(--color-ink)",
  },
  headerEnd: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  sensitivity: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--color-warning-ink)",
  },
  thinking: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    minHeight: "32px",
    color: "var(--color-ink-secondary)",
  },
});

export function AgentIdChip({ id }: { id: string }) {
  const styles = useStyles();
  return <code className={styles.chip}>{id}</code>;
}

export type SensitivityIndicatorProps = {
  label?: string;
  size?: "small" | "medium";
};

export function SensitivityIndicator({
  label = "Generated from sensitive data",
  size = "small",
}: SensitivityIndicatorProps) {
  const styles = useStyles();
  return (
    <Tooltip content={label} relationship="label">
      <Badge
        className={styles.sensitivity}
        appearance="tint"
        color="warning"
        size={size}
        icon={<ShieldLock20Regular />}
      >
        Sensitive
      </Badge>
    </Tooltip>
  );
}

export type AssistantHeaderProps = {
  name?: string;
  mark?: ReactNode;
  sensitive?: boolean;
  onInfo?: () => void;
};

export function AssistantHeader({
  name = "Assistant",
  mark = <Sparkle20Regular />,
  sensitive = false,
  onInfo,
}: AssistantHeaderProps) {
  const styles = useStyles();

  return (
    <header className={styles.header}>
      <div className={styles.headerStart}>
        <span className={styles.brandMark} aria-hidden>
          {mark}
        </span>
        <span className={styles.headerName}>{name}</span>
      </div>
      <div className={styles.headerEnd}>
        {sensitive ? <SensitivityIndicator /> : null}
        {onInfo ? (
          <Tooltip content="About this response" relationship="label">
            <Button
              appearance="transparent"
              size="small"
              icon={<Info16Regular />}
              aria-label="About this response"
              onClick={onInfo}
            />
          </Tooltip>
        ) : null}
      </div>
    </header>
  );
}

export function AgentThinkingIndicator({
  label = "Agent is generating a response",
}: {
  label?: string;
}) {
  const styles = useStyles();
  return (
    <span className={styles.thinking} role="status" aria-live="polite">
      <Spinner size="tiny" aria-label={label} />
      <span>{label}</span>
    </span>
  );
}

export function AgentProductMark({
  children = <Sparkle20Regular />,
  label = "Agent",
  size = 24,
}: {
  children?: ReactNode;
  label?: string;
  size?: number;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      style={{
        display: "inline-grid",
        placeItems: "center",
        width: size,
        height: size,
        color: "var(--color-primary)",
      }}
    >
      {children}
    </span>
  );
}
