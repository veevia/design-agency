"use client";

import { makeStyles, mergeClasses, tokens } from "@fluentui/react-components";
import { useId, type ReactNode } from "react";
import { visuallyHidden } from "../../foundations/style-recipes";

export type ChoiceCardOption<Value extends string = string> = {
  value: Value;
  title: ReactNode;
  /** What choosing it does, such as "Opens on Assess, with its owner and team." */
  description?: ReactNode;
  disabled?: boolean;
};

export type ChoiceCardGroupProps<Value extends string = string> = {
  label: ReactNode;
  /** Keep the label for assistive technology when a heading already names the choice. */
  hideLabel?: boolean;
  description?: ReactNode;
  options: ReadonlyArray<ChoiceCardOption<Value>>;
  /** The chosen value; `null` until the person chooses. Nothing is preselected. */
  value: Value | null;
  onChange: (value: Value) => void;
  /** `stack` lists the cards; `grid` puts two to four peers side by side. */
  layout?: "stack" | "grid";
  required?: boolean;
  error?: ReactNode;
  name?: string;
};

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    minWidth: 0,
    margin: 0,
    padding: 0,
    border: "none",
  },
  legend: {
    padding: 0,
    marginBottom: tokens.spacingVerticalS,
    color: "var(--color-ink)",
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
  },
  hidden: visuallyHidden,
  required: {
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightRegular,
  },
  description: {
    margin: 0,
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
  },
  options: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
  },
  grid: {
    gridTemplateColumns: "repeat(auto-fit, minmax(min(160px, 100%), 1fr))",
  },
  card: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    alignContent: "start",
    gap: tokens.spacingVerticalXXS,
    minWidth: 0,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface)",
    cursor: "pointer",
    ":hover": {
      border: `${tokens.strokeWidthThin} solid var(--color-line-control)`,
    },
    ":has(input:focus-visible)": {
      outline: `${tokens.strokeWidthThick} solid var(--color-focus-ring)`,
      outlineOffset: tokens.strokeWidthThick,
    },
  },
  chosen: {
    border: `${tokens.strokeWidthThin} solid var(--color-ink)`,
    background: "var(--color-surface-muted)",
    ":hover": {
      border: `${tokens.strokeWidthThin} solid var(--color-ink)`,
    },
  },
  disabled: {
    cursor: "not-allowed",
    background: "transparent",
    ":hover": {
      border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    },
  },
  input: visuallyHidden,
  title: {
    color: "var(--color-ink)",
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    overflowWrap: "anywhere",
  },
  disabledText: {
    color: "var(--color-ink-tertiary)",
  },
  consequence: {
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
    overflowWrap: "anywhere",
  },
  error: {
    color: "var(--color-error-ink)",
    fontSize: tokens.fontSizeBase200,
  },
});

/**
 * A choice among two to five options shown as cards, each with what it does.
 * Nothing is preselected; the chosen card takes an ink edge on a recessed fill.
 * Native radios inside the cards keep Tab and the arrow keys working.
 */
export function ChoiceCardGroup<Value extends string = string>({
  label,
  hideLabel = false,
  description,
  options,
  value,
  onChange,
  layout = "stack",
  required = false,
  error,
  name,
}: ChoiceCardGroupProps<Value>) {
  const styles = useStyles();
  const id = useId();
  const legendId = `${id}-label`;
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <fieldset
      className={styles.root}
      role="radiogroup"
      aria-labelledby={legendId}
      aria-describedby={describedBy}
      aria-required={required || undefined}
      aria-invalid={error ? true : undefined}
    >
      <legend id={legendId} className={mergeClasses(styles.legend, hideLabel && styles.hidden)}>
        {label}
        {required ? <span className={styles.required}> Required</span> : null}
      </legend>
      {description ? (
        <p id={descriptionId} className={styles.description}>
          {description}
        </p>
      ) : null}
      <div className={mergeClasses(styles.options, layout === "grid" && styles.grid)}>
        {options.map((option) => {
          const checked = option.value === value;
          return (
            <label
              key={option.value}
              className={mergeClasses(
                styles.card,
                checked && styles.chosen,
                option.disabled && styles.disabled,
              )}
              data-chosen={checked || undefined}
            >
              <input
                className={styles.input}
                type="radio"
                name={name ?? id}
                value={option.value}
                checked={checked}
                disabled={option.disabled}
                onChange={() => onChange(option.value)}
              />
              <span className={mergeClasses(styles.title, option.disabled && styles.disabledText)}>
                {option.title}
              </span>
              {option.description ? (
                <span className={styles.consequence}>{option.description}</span>
              ) : null}
            </label>
          );
        })}
      </div>
      {error ? (
        <span id={errorId} className={styles.error}>
          {error}
        </span>
      ) : null}
    </fieldset>
  );
}
