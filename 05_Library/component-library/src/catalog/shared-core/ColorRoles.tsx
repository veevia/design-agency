"use client";

import { makeStyles, tokens } from "@fluentui/react-components";

const useStyles = makeStyles({
  colors: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: tokens.spacingHorizontalM,
  },
  swatch: {
    minHeight: "96px",
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingHorizontalL,
    display: "flex",
    alignItems: "flex-end",
  },
});

export const colorRoles = [
  ["Canvas", "var(--color-canvas)", "var(--color-ink)"],
  ["Surface", "var(--color-surface)", "var(--color-ink)"],
  ["Primary", "var(--color-primary)", "var(--color-on-primary)"],
  ["Accent", "var(--color-accent)", "var(--color-on-accent)"],
  ["Success", "var(--color-success-soft)", "var(--color-success-ink)"],
  ["Warning", "var(--color-warning-soft)", "var(--color-warning-ink)"],
  ["Error", "var(--color-error-soft)", "var(--color-error-ink)"],
] as const;

/** The semantic color roles as the surrounding design profile resolves them. */
export function ColorRoles() {
  const styles = useStyles();
  return (
    <div className={styles.colors}>
      {colorRoles.map(([name, background, color]) => (
        <div className={styles.swatch} key={name} style={{ background, color }}>
          <strong>{name}</strong>
        </div>
      ))}
    </div>
  );
}
