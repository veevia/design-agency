"use client";

import {
  Body1,
  Button,
  Field,
  makeStyles,
  mergeClasses,
  SpinButton,
  Title3,
  tokens,
  useId,
} from "@fluentui/react-components";
import { ArrowReset20Regular } from "@fluentui/react-icons";
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";

export type WhatIfField = {
  id: string;
  label: string;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  value: number;
  hint?: ReactNode;
};

export type WhatIfPlannerProps = {
  title: ReactNode;
  description?: ReactNode;
  fields: WhatIfField[];
  /** Called only with values that pass min/max and `validate`. */
  onChange: (id: string, value: number) => void;
  onReset: () => void;
  /** Extra rule for an in-range value; return the message to show, or undefined. */
  validate?: (id: string, value: number) => string | undefined;
  /** Live result of the scenario: beside the form when wide, below it when narrow. */
  preview?: ReactNode;
  previewLabel?: string;
  resetLabel?: string;
};

const useStyles = makeStyles({
  root: {
    containerType: "inline-size",
    minWidth: 0,
  },
  layout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingHorizontalXL,
    alignItems: "start",
    "@container (min-width: 720px)": {
      gridTemplateColumns: "minmax(0, 3fr) minmax(0, 2fr)",
    },
  },
  form: {
    containerType: "inline-size",
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalL,
    minWidth: 0,
    margin: 0,
  },
  header: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
  },
  heading: {
    margin: 0,
  },
  description: {
    margin: 0,
    color: "var(--color-ink-secondary)",
  },
  fields: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    alignItems: "start",
    gap: tokens.spacingVerticalM,
    "@container (min-width: 480px)": {
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      columnGap: tokens.spacingHorizontalL,
    },
  },
  field: {
    minWidth: 0,
  },
  unit: {
    color: "var(--color-ink-tertiary)",
    fontWeight: tokens.fontWeightRegular,
  },
  spin: {
    width: "100%",
    minWidth: 0,
  },
  footer: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
  },
  summary: {
    margin: 0,
    minWidth: 0,
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
  },
  summaryError: {
    color: "var(--color-error-ink)",
  },
  preview: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    minWidth: 0,
    padding: tokens.spacingHorizontalL,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface-muted)",
  },
  previewHeading: {
    margin: 0,
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightBase200,
  },
});

function parseEntry(text: string) {
  const trimmed = text.trim();
  const value = Number(trimmed);
  return trimmed !== "" && Number.isFinite(value) ? value : null;
}

const formatNumber = (value: number) =>
  Number.isInteger(value) ? String(value) : String(Number(value.toFixed(6)));

function rangeMessage(field: WhatIfField, value: number) {
  const unit = field.unit ? ` ${field.unit}` : "";
  const { min, max } = field;
  const below = min !== undefined && value < min;
  const above = max !== undefined && value > max;
  if (!below && !above) return undefined;
  if (min !== undefined && max !== undefined) {
    return `Enter a value from ${formatNumber(min)} to ${formatNumber(max)}${unit}.`;
  }
  if (min !== undefined) return `Enter ${formatNumber(min)}${unit} or more.`;
  return `Enter ${formatNumber(max as number)}${unit} or less.`;
}

/**
 * What-if planning form: numeric assumptions with inline validation beside a
 * live preview. Invalid entries stay visible with their message and are not
 * sent to `onChange`, so the preview keeps the last valid scenario and says so.
 */
export function WhatIfPlanner({
  title,
  description,
  fields,
  onChange,
  onReset,
  validate,
  preview,
  previewLabel = "Scenario preview",
  resetLabel = "Reset to baseline",
}: WhatIfPlannerProps) {
  const styles = useStyles();
  const headingId = useId("what-if-title-");
  const previewId = useId("what-if-preview-");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const committedEvent = useRef<SyntheticEvent | null>(null);

  const messageFor = (field: WhatIfField, value: number) =>
    rangeMessage(field, value) ?? validate?.(field.id, value);

  const clearDrafts = (ids: string[]) =>
    setDrafts((current) => {
      if (!ids.some((id) => id in current)) return current;
      const next = { ...current };
      for (const id of ids) delete next[id];
      return next;
    });

  const commit = (field: WhatIfField, value: number | null | undefined, text?: string) => {
    const parsed = value ?? (text === undefined ? null : parseEntry(text));
    if (parsed !== null && !messageFor(field, parsed)) {
      clearDrafts([field.id]);
      onChange(field.id, parsed);
      return;
    }
    setDrafts((current) => ({ ...current, [field.id]: text ?? String(value ?? "") }));
  };

  // Fluent only reports text that differs from the committed number, so
  // retyping that number over a held entry would never clear it. Commit held
  // entries from the input itself and skip Fluent's echo of the same event.
  const commitHeldEntry = (
    field: WhatIfField,
    event: FocusEvent<HTMLInputElement> | KeyboardEvent<HTMLInputElement>,
  ) => {
    if (drafts[field.id] === undefined) return;
    committedEvent.current = event;
    commit(field, null, event.currentTarget.value);
  };

  const validation = fields.map((field) => {
    const draft = drafts[field.id];
    if (draft === undefined) return messageFor(field, field.value);
    const parsed = parseEntry(draft);
    return parsed === null ? "Enter a number." : messageFor(field, parsed);
  });
  const invalidCount = validation.filter(Boolean).length;
  const heldCount = fields.filter(
    (field, index) => drafts[field.id] !== undefined && validation[index],
  ).length;

  // A held entry can become valid when a dependent rule changes; apply it so
  // the field and the preview never disagree.
  useEffect(() => {
    const ready = fields.filter((field, index) => {
      const draft = drafts[field.id];
      return draft !== undefined && !validation[index] && parseEntry(draft) !== null;
    });
    if (ready.length === 0) return;
    clearDrafts(ready.map((field) => field.id));
    for (const field of ready) onChange(field.id, parseEntry(drafts[field.id] ?? "") as number);
  });

  return (
    <div className={styles.root}>
      <div className={styles.layout}>
        <form
          className={styles.form}
          noValidate
          aria-labelledby={headingId}
          onSubmit={(event) => event.preventDefault()}
        >
          <header className={styles.header}>
            <Title3 as="h2" className={styles.heading} id={headingId}>
              {title}
            </Title3>
            {description ? <Body1 className={styles.description}>{description}</Body1> : null}
          </header>
          <div className={styles.fields}>
            {fields.map((field, index) => {
              const message = validation[index];
              const draft = drafts[field.id];
              return (
                <Field
                  className={styles.field}
                  key={field.id}
                  label={
                    <>
                      {field.label}
                      {field.unit ? <span className={styles.unit}>{` (${field.unit})`}</span> : null}
                    </>
                  }
                  hint={field.hint ? { children: field.hint } : undefined}
                  validationState={message ? "error" : "none"}
                  validationMessage={message}
                >
                  <SpinButton
                    className={styles.spin}
                    value={field.value}
                    displayValue={draft}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    input={{
                      onBlur: (event) => commitHeldEntry(field, event),
                      onKeyDown: (event) => {
                        if (event.key === "Enter") commitHeldEntry(field, event);
                      },
                    }}
                    onChange={(event, data) => {
                      if (event === committedEvent.current) return;
                      commit(field, data.value, data.displayValue);
                    }}
                  />
                </Field>
              );
            })}
          </div>
          <div className={styles.footer}>
            <p
              className={mergeClasses(styles.summary, invalidCount > 0 && styles.summaryError)}
              role="status"
            >
              {invalidCount === 0
                ? "All assumptions are within range."
                : `${invalidCount} ${invalidCount === 1 ? "value needs" : "values need"} attention.${
                    heldCount > 0 ? " The preview uses the last valid entries." : ""
                  }`}
            </p>
            <Button
              appearance="secondary"
              icon={<ArrowReset20Regular />}
              onClick={() => {
                setDrafts({});
                onReset();
              }}
            >
              {resetLabel}
            </Button>
          </div>
        </form>
        {preview ? (
          <section className={styles.preview} aria-labelledby={previewId}>
            <h3 className={styles.previewHeading} id={previewId}>
              {previewLabel}
            </h3>
            {preview}
          </section>
        ) : null}
      </div>
    </div>
  );
}
