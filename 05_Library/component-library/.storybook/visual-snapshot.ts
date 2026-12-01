import type { StoryContext } from "@storybook/react-vite";
import "./test-bridges";

/**
 * Visual regression step. Under `npm run test-storybook` each story is
 * screenshotted at 1024 px wide and its full height (up to 3000 px), in the
 * state its play function leaves it (open menus and popovers included), and
 * compared with its reference image in
 * `.storybook/visual-baselines/`. A missing reference is written and the test
 * fails once so the new image is reviewed. Refresh intended changes with
 * `npm run test-storybook:update-visual`.
 *
 * Opt out per story with `parameters.visual: false` (for pages generated from
 * repository data, whose pixels change whenever the repository does).
 */
export const visualWidth = 1024;
export const visualMaxHeight = 3000;
const minimumHeight = 900;


function settle() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setTimeout(resolve, 180)),
    );
  });
}

export async function visualSnapshot(context: StoryContext) {
  const snapshot = globalThis.__workspaceVisualSnapshot;
  const viewport = globalThis.__workspaceLayoutViewport;
  if (!snapshot || !viewport || context.parameters.visual === false) return;

  const initial = { width: window.innerWidth, height: window.innerHeight };
  // A blinking caret never produces a stable frame. Hide it rather than blur
  // the field, because blurring would close comboboxes and popovers.
  const caret = document.createElement("style");
  caret.textContent = "* { caret-color: transparent !important; }";
  document.head.append(caret);
  try {
    await viewport(visualWidth, minimumHeight);
    await document.fonts?.ready;
    await settle();
    const story = document.querySelector<HTMLElement>("#storybook-root") ?? document.body;
    const contentHeight = Math.ceil(
      Math.max(story.scrollHeight, story.getBoundingClientRect().height),
    );
    const height = Math.min(visualMaxHeight, Math.max(minimumHeight, contentHeight));
    if (height > minimumHeight) {
      await viewport(visualWidth, height);
      await settle();
    }
    await snapshot(context.id);
  } finally {
    caret.remove();
    await viewport(initial.width, initial.height);
  }
}
