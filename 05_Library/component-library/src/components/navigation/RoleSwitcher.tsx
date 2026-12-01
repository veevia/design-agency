"use client";

import type { ReactElement } from "react";
import { ContextBadge, ContextSwitcher } from "./ContextSwitcher";

export type RoleSwitcherOption = {
  id: string;
  label: string;
  initials?: string;
  description?: string;
  badge?: string;
  icon?: ReactElement;
  disabled?: boolean;
};

export type RoleSwitcherProps = {
  options: RoleSwitcherOption[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
  compact?: boolean;
};

/** Role preset of ContextSwitcher: avatar media, the role badge as the trigger meta line. */
export function RoleSwitcher({
  options,
  value,
  onChange,
  ariaLabel = "Switch role",
  compact = false,
}: RoleSwitcherProps) {
  return (
    <ContextSwitcher
      ariaLabel={ariaLabel}
      placeholder="Choose role"
      media="avatar"
      compact={compact}
      value={value}
      onChange={onChange}
      options={options.map((option) => ({
        id: option.id,
        label: option.label,
        initials: option.initials,
        description: option.description,
        meta: option.badge,
        icon: option.icon,
        disabled: option.disabled,
        badges: option.badge ? [<ContextBadge key="badge">{option.badge}</ContextBadge>] : [],
      }))}
    />
  );
}
