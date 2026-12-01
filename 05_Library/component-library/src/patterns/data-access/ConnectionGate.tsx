"use client";

import {
  Badge,
  Button,
  Caption1,
  makeStyles,
  mergeClasses,
  ProgressBar,
  Radio,
  RadioGroup,
  Spinner,
  tokens,
  Title2,
} from "@fluentui/react-components";
import {
  Checkmark20Regular,
  Database20Regular,
  Circle20Regular,
  ErrorCircle20Regular,
} from "@fluentui/react-icons";
import type { ReactNode } from "react";
import { StateNotice } from "../../components/feedback/StateNotice";

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXL,
    maxWidth: "960px",
  },
  header: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXS,
    maxWidth: "72ch",
  },
  description: {
    margin: 0,
    color: "var(--color-ink-secondary)",
    lineHeight: tokens.lineHeightBase400,
  },
  options: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))",
    gap: tokens.spacingHorizontalM,
  },
  option: {
    display: "grid",
    gridTemplateColumns: "24px minmax(0, 1fr)",
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingHorizontalL,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface)",
    cursor: "pointer",
  },
  optionSelected: {
    border: `${tokens.strokeWidthThin} solid var(--color-primary)`,
  },
  optionDisabled: {
    opacity: 0.55,
    cursor: "not-allowed",
  },
  optionBody: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXS,
    minWidth: 0,
  },
  optionHeader: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalS,
  },
  optionName: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
  },
  optionMeta: {
    color: "var(--color-ink-tertiary)",
  },
  actionRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingHorizontalL,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface-muted)",
  },
  selection: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
  },
  progress: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingHorizontalL,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface)",
  },
  steps: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    margin: 0,
    padding: 0,
    listStyleType: "none",
  },
  step: {
    display: "grid",
    gridTemplateColumns: "20px minmax(0, 1fr)",
    gap: tokens.spacingHorizontalS,
    alignItems: "center",
  },
  stepIcon: {
    display: "inline-flex",
    color: "var(--color-ink-tertiary)",
  },
  stepIconComplete: {
    color: "var(--color-success-ink)",
  },
  stepIconError: {
    color: "var(--color-error-ink)",
  },
  connected: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
  },
});

export type ConnectionWorkspace = {
  id: string;
  name: string;
  shortLabel?: string;
  plantCount: number;
  location: string;
  description: string;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
};

export type ConnectionStep = {
  id: string;
  label: string;
  state: "waiting" | "running" | "complete" | "error";
  detail?: ReactNode;
};

export type ConnectionGateProps = {
  title?: ReactNode;
  description?: ReactNode;
  workspaces: ConnectionWorkspace[];
  selectedId: string;
  state?: "idle" | "connecting" | "connected" | "error";
  steps?: ConnectionStep[];
  error?: string;
  onSelect: (id: string) => void;
  onConnect?: () => void;
  onContinue?: () => void;
  onDisconnect?: () => void;
  connectLabel?: string;
};

export function ConnectionGate({
  title = "Choose your workspace",
  description = "Select a workspace to load its plants, signals and cases.",
  workspaces,
  selectedId,
  state = "idle",
  steps = [],
  error,
  onSelect,
  onConnect,
  onContinue,
  onDisconnect,
  connectLabel = "Connect workspace",
}: ConnectionGateProps) {
  const styles = useStyles();
  const selected =
    workspaces.find((workspace) => workspace.id === selectedId) ??
    workspaces.find((workspace) => !workspace.disabled);
  const completeSteps = steps.filter((step) => step.state === "complete").length;
  const progress =
    steps.length > 0
      ? Math.max(
          completeSteps / steps.length,
          steps.some((step) => step.state === "running") ? 0.08 : 0,
        )
      : 0;

  return (
    <section className={styles.root} aria-label="Workspace connection">
      <header className={styles.header}>
        <Title2 as="h1">{title}</Title2>
        <p className={styles.description}>{description}</p>
      </header>

      <RadioGroup
        className={styles.options}
        aria-label="Available workspaces"
        value={selected?.id}
        onChange={(_, data) => onSelect(data.value)}
      >
        {workspaces.map((workspace) => (
          <label
            className={mergeClasses(
              styles.option,
              workspace.id === selected?.id && styles.optionSelected,
              workspace.disabled && styles.optionDisabled,
            )}
            key={workspace.id}
          >
            <Radio
              value={workspace.id}
              disabled={workspace.disabled || state === "connecting"}
            />
            <span className={styles.optionBody}>
              <span className={styles.optionHeader}>
                <span className={styles.optionName}>
                  {workspace.icon ?? <Database20Regular aria-hidden />}
                  {workspace.shortLabel ?? workspace.name}
                </span>
                {workspace.badge ?? (
                  <Badge appearance="tint" color="subtle" size="small">
                    {workspace.plantCount} plants
                  </Badge>
                )}
              </span>
              <strong>{workspace.name}</strong>
              <Caption1 className={styles.optionMeta}>
                {workspace.location}
              </Caption1>
              <span>{workspace.description}</span>
            </span>
          </label>
        ))}
      </RadioGroup>

      {state === "connecting" ? (
        <section className={styles.progress} aria-label="Connection progress">
          <ProgressBar
            value={progress}
            aria-label={`${completeSteps} of ${steps.length} connection steps complete`}
            thickness="medium"
            color="brand"
          />
          <ol className={styles.steps}>
            {steps.map((step) => (
              <li className={styles.step} key={step.id}>
                <span
                  className={mergeClasses(
                    styles.stepIcon,
                    step.state === "complete" && styles.stepIconComplete,
                    step.state === "error" && styles.stepIconError,
                  )}
                  aria-hidden
                >
                  {step.state === "running" ? (
                    <Spinner size="tiny" />
                  ) : step.state === "complete" ? (
                    <Checkmark20Regular />
                  ) : step.state === "error" ? (
                    <ErrorCircle20Regular />
                  ) : (
                    <Circle20Regular />
                  )}
                </span>
                <span>
                  <strong>{step.label}</strong>
                  {step.detail ? <Caption1 as="p">{step.detail}</Caption1> : null}
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {state === "error" ? (
        <StateNotice
          tone="error"
          title="The workspace did not connect"
          description={
            error ?? "Check the source configuration, then try the connection again."
          }
        />
      ) : null}

      {state === "connected" ? (
        <div className={styles.connected}>
          <StateNotice
            tone="success"
            title={`${selected?.shortLabel ?? selected?.name ?? "Workspace"} connected`}
            description={
              selected
                ? `${selected.plantCount} plants are ready with their latest signals, cases and source status.`
                : "The workspace is ready."
            }
          />
          <div className={styles.actionRow}>
            <span />
            <div>
              {onDisconnect ? (
                <Button appearance="transparent" onClick={onDisconnect}>
                  Disconnect
                </Button>
              ) : null}
              <Button appearance="primary" onClick={onContinue}>
                Open workspace
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.actionRow}>
          <div className={styles.selection}>
            <Caption1>Selected workspace</Caption1>
            <strong>{selected?.name ?? "Select a workspace"}</strong>
            {selected ? (
              <Caption1 className={styles.optionMeta}>
                {selected.plantCount} plants · {selected.location}
              </Caption1>
            ) : null}
          </div>
          <Button
            appearance="primary"
            disabled={!selected || state === "connecting"}
            onClick={onConnect}
          >
            {state === "connecting" ? "Connecting…" : connectLabel}
          </Button>
        </div>
      )}
    </section>
  );
}
