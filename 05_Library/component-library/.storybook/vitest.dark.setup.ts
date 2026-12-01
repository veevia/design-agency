import "./test-bridges";

// Dark pass: every story renders in dark mode where its system supports it, and
// axe re-checks contrast. Layout and visual bridges are not installed, so those
// steps are skipped here; layout does not change with color mode.
globalThis.__workspaceColorMode = "dark";
