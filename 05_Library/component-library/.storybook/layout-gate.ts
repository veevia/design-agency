import type { StoryContext } from "@storybook/react-vite";
import "./test-bridges";

/**
 * Responsive layout gate. Under `npm run test-storybook` every story is
 * re-measured at the four review widths and fails when the page scrolls
 * sideways or when content is cut off by an `overflow: hidden` ancestor.
 * Outside Vitest (the dev server) the viewport bridge is absent and the gate
 * is a no-op.
 *
 * Opt out or narrow per story with `parameters.layoutGate`:
 *   layoutGate: false
 *   layoutGate: { widths: [768, 1024, 1440], ignore: [".my-intentional-crop"] }
 */
export const layoutGateWidths = [320, 768, 1024, 1440] as const;

export type LayoutGateParameter =
  | false
  | {
      widths?: number[];
      ignore?: string[];
    };


const tolerance = 1;
const maxReported = 6;

const exemptSelectors = [
  "[data-tabster-dummy]",
  "[role='progressbar']",
  ".fui-Avatar",
  ".fui-Spinner",
  ".fui-Skeleton",
  ".fui-Tooltip__content",
  "[data-layout-gate='ignore']",
];

function settle() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setTimeout(resolve, 60)),
    );
  });
}

function describe(element: Element): string {
  const tag = element.tagName.toLowerCase();
  const label =
    element.getAttribute("aria-label") ??
    element.getAttribute("title") ??
    (element.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 48);
  const className =
    typeof element.className === "string"
      ? element.className
          .split(" ")
          .filter((name) => name.startsWith("fui-") || /^[a-z]/i.test(name))
          .slice(0, 2)
          .join(".")
      : "";
  const own = `${tag}${className ? `.${className}` : ""}${label ? ` "${label}"` : ""}`;
  if (label || !element.parentElement) return own;
  return `${own} in ${describe(element.parentElement)}`;
}

function isVisible(element: Element, style: CSSStyleDeclaration) {
  if (style.display === "none" || style.visibility === "hidden") return false;
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function clipsHorizontally(style: CSSStyleDeclaration) {
  return style.overflowX === "hidden" || style.overflowX === "clip";
}

function scrollsHorizontally(style: CSSStyleDeclaration) {
  return style.overflowX === "auto" || style.overflowX === "scroll";
}

function isVisuallyHidden(rect: DOMRect, style: CSSStyleDeclaration) {
  return (
    (rect.width <= 1 && rect.height <= 1) ||
    style.clip === "rect(0px, 0px, 0px, 0px)" ||
    style.clipPath === "inset(50%)"
  );
}

function insideScroller(element: HTMLElement) {
  for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
    if (scrollsHorizontally(getComputedStyle(node))) return true;
  }
  return false;
}

/** The outermost elements that extend past the viewport edge. */
function findEscapers(ignore: string[]) {
  const skip = [...exemptSelectors, ...ignore].join(",");
  const edge = document.documentElement.clientWidth + tolerance;
  const escapers: string[] = [];
  for (const element of document.body.querySelectorAll<HTMLElement>("body *")) {
    if (escapers.length >= 3) break;
    if (element.closest(skip)) continue;
    const style = getComputedStyle(element);
    if (!isVisible(element, style)) continue;
    const rect = element.getBoundingClientRect();
    const parent = element.parentElement;
    if (rect.right <= edge || !parent) continue;
    if (insideScroller(element)) continue;
    if (parent !== document.body && parent.getBoundingClientRect().right > edge) continue;
    escapers.push(`${describe(element)} reaches ${Math.round(rect.right)}px`);
  }
  return escapers;
}

/** Elements cut off by a clipping ancestor, ignoring intentional crops. */
function findClipped(ignore: string[]) {
  const skip = [...exemptSelectors, ...ignore].join(",");
  const offenders: string[] = [];
  const elements = document.body.querySelectorAll<HTMLElement>("body *");

  for (const element of elements) {
    if (offenders.length >= maxReported) break;
    if (!(element instanceof HTMLElement)) continue;
    if (element.closest(skip)) continue;
    const style = getComputedStyle(element);
    if (!isVisible(element, style) || style.position === "fixed") continue;
    const rect = element.getBoundingClientRect();
    if (isVisuallyHidden(rect, style)) continue;

    let ancestor = element.parentElement;
    while (ancestor && ancestor !== document.body) {
      const ancestorStyle = getComputedStyle(ancestor);
      if (scrollsHorizontally(ancestorStyle)) break;
      if (ancestorStyle.textOverflow === "ellipsis") break;
      if (clipsHorizontally(ancestorStyle)) {
        const box = ancestor.getBoundingClientRect();
        if (isVisuallyHidden(box, ancestorStyle)) break;
        const overflowRight = rect.right - box.right;
        const overflowLeft = box.left - rect.left;
        if (overflowRight > tolerance || overflowLeft > tolerance) {
          offenders.push(
            `${describe(element)} clipped by ${describe(ancestor)} (${Math.round(
              Math.max(overflowRight, overflowLeft),
            )}px)`,
          );
        }
        break;
      }
      ancestor = ancestor.parentElement;
    }
  }

  return offenders;
}

export async function layoutGate(context: StoryContext) {
  const bridge = globalThis.__workspaceLayoutViewport;
  const parameter = context.parameters.layoutGate as LayoutGateParameter | undefined;
  if (!bridge || parameter === false) return;

  const widths = parameter?.widths ?? [...layoutGateWidths];
  const ignore = parameter?.ignore ?? [];
  const initial = { width: window.innerWidth, height: window.innerHeight };
  const failures: string[] = [];

  try {
    for (const width of widths) {
      await bridge(width, 900);
      await settle();
      const pageOverflow =
        document.documentElement.scrollWidth - document.documentElement.clientWidth;
      if (pageOverflow > tolerance) {
        const escapers = findEscapers(ignore);
        failures.push(
          `${width}px: page scrolls sideways by ${pageOverflow}px${
            escapers.length > 0 ? ` (${escapers.join("; ")})` : ""
          }`,
        );
      }
      for (const offender of findClipped(ignore)) {
        failures.push(`${width}px: ${offender}`);
      }
    }
  } finally {
    await bridge(initial.width, initial.height);
    await settle();
  }

  if (failures.length > 0) {
    throw new Error(
      `Layout gate failed for "${context.title} / ${context.name}":\n  ${failures.join("\n  ")}`,
    );
  }
}
