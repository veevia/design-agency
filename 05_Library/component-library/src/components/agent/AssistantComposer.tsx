"use client";

import {
  Button,
  Card,
  makeStyles,
  mergeClasses,
  tokens,
  Textarea,
} from "@fluentui/react-components";
import {
  Add20Regular,
  Briefcase20Regular,
  Mic20Regular,
  Options20Regular,
  Send20Regular,
} from "@fluentui/react-icons";

const useStyles = makeStyles({
  root: {
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusXLarge,
    boxShadow: tokens.shadow4,
    overflow: "hidden",
  },
  compact: {
    borderRadius: tokens.borderRadiusMedium,
  },
  textarea: {
    width: "100%",
  },
  footer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingHorizontalS,
    borderTop: `${tokens.strokeWidthThin} solid var(--color-line)`,
  },
  tools: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  end: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
});

export type AssistantComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onSources?: () => void;
  onAgents?: () => void;
  placeholder?: string;
  ariaLabel?: string;
  compact?: boolean;
  showTools?: boolean;
  disabled?: boolean;
};

export function AssistantComposer({
  value,
  onChange,
  onSubmit,
  onSources,
  onAgents,
  placeholder = "Message the assistant",
  ariaLabel = "Message the assistant",
  compact = false,
  showTools = true,
  disabled = false,
}: AssistantComposerProps) {
  const styles = useStyles();
  const canSend = value.trim().length > 0 && !disabled;

  const submit = () => {
    if (canSend) onSubmit(value.trim());
  };

  return (
    <Card
      className={mergeClasses(styles.root, compact && styles.compact)}
      appearance="outline"
    >
      <Textarea
        className={styles.textarea}
        appearance="filled-lighter"
        resize="vertical"
        placeholder={placeholder}
        aria-label={ariaLabel}
        value={value}
        disabled={disabled}
        onChange={(_, data) => onChange(data.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            submit();
          }
        }}
      />
      <div className={styles.footer}>
        <div className={styles.tools}>
          <Button
            appearance="transparent"
            icon={<Add20Regular />}
            size="small"
            aria-label="Add content"
            disabled={disabled}
          />
          {showTools ? (
            <>
              <Button
                appearance="transparent"
                size="small"
                icon={<Options20Regular />}
                aria-label={compact ? "Choose agents" : undefined}
                onClick={onAgents}
              >
                {compact ? null : "Agents"}
              </Button>
              <Button
                appearance="transparent"
                size="small"
                icon={<Briefcase20Regular />}
                aria-label={compact ? "Choose sources" : undefined}
                onClick={onSources}
              >
                {compact ? null : "Sources"}
              </Button>
            </>
          ) : null}
        </div>
        <div className={styles.end}>
          <Button
            appearance="transparent"
            icon={<Mic20Regular />}
            size="small"
            aria-label="Dictate"
            disabled={disabled}
          />
          {canSend ? (
            <Button
              appearance="primary"
              icon={<Send20Regular />}
              aria-label="Send"
              onClick={submit}
            />
          ) : null}
        </div>
      </div>
    </Card>
  );
}
