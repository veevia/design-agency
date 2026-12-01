"use client";

import type { ReactElement, ReactNode } from "react";
import { ContextBadge, ContextSwitcher } from "./ContextSwitcher";

export type HubSwitcherOption = {
  id: string;
  label: string;
  description?: string;
  shortLabel?: string;
  icon?: ReactElement;
  lastUsed?: boolean;
  disabled?: boolean;
  badge?: ReactNode;
};

export type HubSwitcherProps = {
  options: HubSwitcherOption[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
  compact?: boolean;
};

/** Hub preset of ContextSwitcher: icon media, description as the trigger meta line. */
export function HubSwitcher({
  options,
  value,
  onChange,
  ariaLabel = "Switch hub",
  compact = false,
}: HubSwitcherProps) {
  return (
    <ContextSwitcher
      ariaLabel={ariaLabel}
      placeholder="Choose hub"
      compact={compact}
      value={value}
      onChange={onChange}
      options={options.map((option) => ({
        id: option.id,
        label: option.label,
        shortLabel: option.shortLabel,
        description: option.description,
        meta: option.description,
        icon: option.icon,
        disabled: option.disabled,
        badges: [
          option.lastUsed ? <ContextBadge key="last-used">Last used</ContextBadge> : null,
          option.badge ? <span key="badge">{option.badge}</span> : null,
        ].filter(Boolean),
      }))}
    />
  );
}
