"use client";

import {
  InteractionTag,
  InteractionTagPrimary,
  InteractionTagSecondary,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import { useRef, type KeyboardEvent } from "react";

const useStyles = makeStyles({
  root: {
    display: "flex",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalXS,
  },
});

export type FilterChipOption<Value extends string = string> = {
  value: Value;
  label: string;
  removable?: boolean;
};

export type FilterChipGroupProps<Value extends string = string> = {
  options: ReadonlyArray<FilterChipOption<Value>>;
  value?: Value;
  values?: ReadonlyArray<Value>;
  onChange?: (value: Value) => void;
  onRemove?: (value: Value) => void;
  multiSelect?: boolean;
  ariaLabel?: string;
};

export function FilterChipGroup<Value extends string = string>({
  options,
  value,
  values,
  onChange,
  onRemove,
  multiSelect = false,
  ariaLabel = "Filter",
}: FilterChipGroupProps<Value>) {
  const styles = useStyles();
  const rootRef = useRef<HTMLDivElement>(null);
  const isActive = (candidate: Value) =>
    multiSelect ? values?.includes(candidate) === true : value === candidate;

  return (
    <div className={styles.root} role="group" aria-label={ariaLabel} ref={rootRef}>
      {options.map((option, index) => {
        const active = isActive(option.value);
        const canRemove = option.removable === true && onRemove !== undefined;
        const remove = () => {
          onRemove?.(option.value);
          // The removed chip took focus with it; continue at its neighbour.
          requestAnimationFrame(() => {
            const root = rootRef.current;
            if (!root || root.contains(root.ownerDocument.activeElement)) return;
            const chips = root.querySelectorAll<HTMLButtonElement>(".fui-InteractionTagPrimary");
            (chips[index] ?? chips[index - 1])?.focus();
          });
        };
        const removeOnKey = (event: KeyboardEvent<HTMLButtonElement>) => {
          if (canRemove && (event.key === "Delete" || event.key === "Backspace")) {
            event.preventDefault();
            remove();
          }
        };

        return (
          <InteractionTag
            key={option.value}
            appearance={active ? "brand" : "outline"}
            shape="circular"
            size="small"
            selected={active}
          >
            <InteractionTagPrimary
              hasSecondaryAction={canRemove}
              aria-pressed={onChange ? active : undefined}
              onClick={() => onChange?.(option.value)}
              onKeyDown={removeOnKey}
            >
              {option.label}
            </InteractionTagPrimary>
            {canRemove ? (
              <InteractionTagSecondary
                aria-label={`Remove ${option.label}`}
                aria-labelledby={undefined}
                onClick={remove}
                onKeyDown={removeOnKey}
              />
            ) : null}
          </InteractionTag>
        );
      })}
    </div>
  );
}
