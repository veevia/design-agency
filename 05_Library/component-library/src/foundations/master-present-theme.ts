import {
  webDarkTheme,
  webLightTheme,
  type Theme,
} from "@fluentui/react-components";
import {
  masterPresentDarkColors,
  masterPresentLightColors,
} from "./color-modes.generated";

/**
 * Library color roles derived per mode. In Master Present the status colors
 * already meet 4.5:1 as text on surfaces and soft fills in both modes.
 */
const derivedColors = {
  "color-on-accent": "var(--color-on-primary)",
  "color-ink-muted": "var(--color-ink-tertiary)",
  "color-success-ink": "var(--color-success)",
  "color-warning-ink": "var(--color-warning)",
  "color-error-ink": "var(--color-error)",
  // Lineage marks: where a figure came from (source data, AI output, a person).
  "color-lineage-input": "var(--color-entity-blue)",
  "color-lineage-ai": "var(--color-entity-violet)",
  "color-lineage-human": "var(--color-ink)",
};

const sharedTheme: Partial<Theme> = {
  fontFamilyBase: "var(--font-geist-sans), system-ui, sans-serif",
  fontFamilyMonospace: "var(--font-geist-mono)",
  colorBrandBackground: "var(--color-primary)",
  colorBrandBackgroundHover: "var(--color-primary-hover)",
  colorBrandBackgroundPressed: "var(--color-primary-active)",
  colorBrandForeground1: "var(--color-primary)",
  colorBrandForegroundLink: "var(--color-link)",
  colorBrandForegroundLinkHover: "var(--color-link)",
  colorBrandForegroundLinkPressed: "var(--color-link)",
  colorNeutralForeground1: "var(--color-ink)",
  colorNeutralForeground2: "var(--color-ink-secondary)",
  colorNeutralForeground3: "var(--color-ink-tertiary)",
  colorNeutralForegroundOnBrand: "var(--color-on-primary)",
  colorNeutralBackground1: "var(--color-surface)",
  colorNeutralBackground2: "var(--color-canvas)",
  colorNeutralBackground3: "var(--color-surface-muted)",
  colorNeutralBackground4: "var(--color-surface-sunken)",
  // Avatar and persona fills; Fluent's dark #333 left tertiary ink at 3.9:1.
  colorNeutralBackground6: "var(--color-surface-sunken)",
  colorNeutralStroke1: "var(--color-line-control)",
  colorNeutralStroke2: "var(--color-line)",
  colorNeutralStroke3: "var(--color-line)",
  colorStrokeFocus2: "var(--color-focus-ring)",
};

// FluentProvider writes every theme key as a CSS custom property on its root and
// on portals, so the palette follows the provider's mode into dialogs and menus.
export const masterPresentLightTheme: Theme = {
  ...webLightTheme,
  ...sharedTheme,
  ...masterPresentLightColors,
  ...derivedColors,
  ...{ "workspace-color-scheme": "light" },
};

export const masterPresentDarkTheme: Theme = {
  ...webDarkTheme,
  ...sharedTheme,
  ...masterPresentDarkColors,
  ...derivedColors,
  ...{ "workspace-color-scheme": "dark" },
};
