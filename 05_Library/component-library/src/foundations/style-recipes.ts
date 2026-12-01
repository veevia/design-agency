import { tokens } from "@fluentui/react-components";

/**
 * Shared style recipes for `makeStyles`. Spread a recipe into a slot instead of
 * copying its declarations, so a rule changes in one place:
 *
 *   const useStyles = makeStyles({ srOnly: visuallyHidden, label: sectionLabel });
 */

/** Hides content visually and keeps it in the accessibility tree. */
export const visuallyHidden = {
  position: "absolute",
  width: "1px",
  height: "1px",
  margin: "-1px",
  padding: 0,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

/**
 * A short label that names the text or group after it: section titles, field
 * labels in evidence lists, the scope line above a page title. Sentence case
 * with normal tracking at the 12 px floor; both design authorities rule out
 * uppercase, letter-spaced labels.
 */
export const sectionLabel = {
  color: "var(--color-ink-tertiary)",
  fontSize: tokens.fontSizeBase200,
  fontWeight: tokens.fontWeightSemibold,
  lineHeight: tokens.lineHeightBase200,
} as const;

/**
 * Fluent charts draw axis ticks at 10 px; this lifts them to the 12 px floor.
 * Spread it into the slot that wraps a cartesian chart.
 */
/**
 * 13 px control/button label size when the active profile defines
 * `--font-size-body-sm` (such as ClientSystem), falling back to 13 px.
 */
export const controlLabelFontSize = "var(--font-size-body-sm, 13px)";

/**
 * Fluent charts draw axis ticks at 10 px; this lifts them to the 12 px floor.
 * Spread it into the slot that wraps a cartesian chart.
 */
export const chartAxisText = {
  "& .fui-cart__xAxis text, & .fui-cart__yAxis text": {
    fontSize: tokens.fontSizeBase200,
  },
} as const;
