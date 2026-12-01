/**
 * Bridges from the Vitest setup file (Node-controlled browser APIs) to Storybook
 * afterEach hooks that run inside the story iframe. Outside Vitest they are
 * undefined, so the hooks do nothing in `npm run storybook`.
 */
export type ViewportBridge = (width: number, height: number) => Promise<void>;
export type VisualBridge = (name: string) => Promise<void>;

declare global {
  var __workspaceLayoutViewport: ViewportBridge | undefined;
  var __workspaceVisualSnapshot: VisualBridge | undefined;
  // Set by .storybook/vitest.dark.setup.ts to render every story in dark mode
  // where its system supports it.
  var __workspaceColorMode: "light" | "dark" | undefined;
}
