"use client";

import { makeStyles, mergeClasses, tokens } from "@fluentui/react-components";
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { controlLabelFontSize } from "../../foundations/style-recipes";
import { useDesignProfile } from "../../foundations/WorkspaceProvider";

const useStyles = makeStyles({
  root: {
    display: "inline-flex",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalXXS,
    maxWidth: "100%",
    padding: tokens.spacingHorizontalXXS,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface-muted)",
  },
  fill: {
    display: "flex",
    width: "100%",
  },
  option: {
    flex: "1 1 auto",
    minHeight: "28px",
    paddingBlock: tokens.spacingVerticalXXS,
    paddingInline: tokens.spacingHorizontalM,
    border: `${tokens.strokeWidthThin} solid transparent`,
    borderRadius: tokens.borderRadiusSmall,
    background: "transparent",
    color: "var(--color-ink-secondary)",
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightRegular,
    lineHeight: tokens.lineHeightBase300,
    whiteSpace: "nowrap",
    ":hover": {
      color: "var(--color-ink)",
    },
    ":focus-visible": {
      outline: `2px solid var(--color-focus-ring)`,
      outlineOffset: "1px",
    },
    ":disabled": {
      color: "var(--color-ink-tertiary)",
      cursor: "not-allowed",
    },
  },
  selected: {
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    background: "var(--color-surface)",
    color: "var(--color-ink)",
    fontWeight: tokens.fontWeightSemibold,
    boxShadow: tokens.shadow2,
  },
  // The `filled` profile recipe: a 3 px inset group with a 1 px crisp border,
  // 8 px corners, 34 px 13 px/600 segments and the selected one in Ink.
  filledRoot: {
    padding: "3px",
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    background: "var(--color-surface)",
  },
  filledOption: {
    minHeight: "34px",
    padding: "5px 14px",
    borderRadius: tokens.borderRadiusMedium,
    color: "var(--color-ink-muted)",
    fontSize: controlLabelFontSize,
    fontWeight: tokens.fontWeightSemibold,
    ":hover": {
      background: "var(--color-surface-muted)",
      color: "var(--color-ink)",
    },
  },
  filledSelected: {
    border: `${tokens.strokeWidthThin} solid var(--color-ink)`,
    background: "var(--color-ink)",
    color: "var(--color-on-primary)",
    boxShadow: "none",
    ":hover": {
      background: "var(--color-ink)",
      color: "var(--color-on-primary)",
    },
  },
});

export type SegmentedOption<Value extends string = string> = {
  value: Value;
  label: ReactNode;
  disabled?: boolean;
};

export type SegmentedControlProps<Value extends string = string> = {
  options: ReadonlyArray<SegmentedOption<Value>>;
  value: Value;
  onChange: (value: Value) => void;
  ariaLabel: string;
  /** Stretch segments to the container width. */
  fill?: boolean;
};

/**
 * Single choice among two to five peers, such as a cadence, scope or scenario.
 * A radio group: Tab enters at the selected segment, arrow keys move and select.
 * Use tabs instead when the choice swaps a whole panel of content.
 */
export function SegmentedControl<Value extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
  fill = false,
}: SegmentedControlProps<Value>) {
  const styles = useStyles();
  const filled = useDesignProfile().controls?.segments === "filled";
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const enabled = options
    .map((option, index) => ({ option, index }))
    .filter(({ option }) => !option.disabled);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const focusIndex =
    selectedIndex >= 0 && !options[selectedIndex]?.disabled
      ? selectedIndex
      : (enabled[0]?.index ?? 0);

  const move = (event: KeyboardEvent, currentIndex: number) => {
    const position = enabled.findIndex(({ index }) => index === currentIndex);
    const targets: Record<string, number> = {
      ArrowRight: position + 1,
      ArrowDown: position + 1,
      ArrowLeft: position - 1,
      ArrowUp: position - 1,
      Home: 0,
      End: enabled.length - 1,
    };
    if (!(event.key in targets) || enabled.length === 0) return;
    event.preventDefault();
    const target = enabled[(targets[event.key] + enabled.length) % enabled.length];
    refs.current[target.index]?.focus();
    onChange(target.option.value);
  };

  return (
    <div
      className={mergeClasses(styles.root, filled && styles.filledRoot, fill && styles.fill)}
      role="radiogroup"
      aria-label={ariaLabel}
    >
      {options.map((option, index) => {
        const checked = option.value === value;
        return (
          <button
            className={mergeClasses(
              styles.option,
              filled && styles.filledOption,
              checked && styles.selected,
              checked && filled && styles.filledSelected,
            )}
            key={option.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={option.disabled}
            tabIndex={index === focusIndex ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => move(event, index)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
