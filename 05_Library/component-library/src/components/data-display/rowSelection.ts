import type { MouseEvent } from "react";

const nestedControl = [
  "a[href]",
  "button",
  "input",
  "label",
  "select",
  "summary",
  "textarea",
  "[contenteditable='true']",
  "[role='button']",
  "[role='checkbox']",
  "[role='link']",
  "[role='menuitem']",
  "[role='radio']",
  "[role='switch']",
  "[role='tab']",
].join(", ");

/**
 * True when a click on a selectable row or card started on a control inside
 * it, so the control's own action runs without also selecting the row.
 */
export function isFromNestedControl(event: MouseEvent<HTMLElement>) {
  const target = event.target instanceof Element ? event.target : null;
  const control = target?.closest(nestedControl);
  return Boolean(control && control !== event.currentTarget && event.currentTarget.contains(control));
}
