import type { FluentProviderCustomStyleHooks, Theme } from "@fluentui/react-components";
import { masterPresentDarkTheme, masterPresentLightTheme } from "./master-present-theme";

/**
 * A design system's look: its Fluent themes and optional component style
 * hooks. Shared Core supplies `sharedCoreProfile`; each product system exports
 * its own profile from its package entry, so WorkspaceProvider never imports a
 * product.
 */
export type DesignProfile = {
  /** Matches the system's `designProfile` in component-registry.json. */
  id: string;
  light: Theme;
  /** Omit for a light-only system; a dark request then renders light. */
  dark?: Theme;
  /** Component recipes the system applies through Fluent's style hooks. */
  customStyleHooks?: FluentProviderCustomStyleHooks;
  /** How Shared Core draws states the system's authority constrains. */
  states?: ProfileStateRecipes;
  /** How Shared Core draws controls the system's authority specifies. */
  controls?: ProfileControlRecipes;
};

/** State recipes a design system can choose for Shared Core's data views. */
export type ProfileStateRecipes = {
  /**
   * `skeleton` (default) draws placeholder shapes while data loads. `message`
   * keeps the frame and says in words what is loading, for systems whose
   * authority forbids grey placeholder bars that read as data.
   */
  loading?: "skeleton" | "message";
  /**
   * `card` (default) uses Fluent's standard toast card at bottom-end. `ink-bar`
   * renders a single-line Ink bar with white text centered above the bottom edge.
   */
  toast?: "card" | "ink-bar";
};

/** Master Present light and dark: the brand-neutral Shared Core look. */
export const sharedCoreProfile: DesignProfile = {
  id: "shared-core",
  light: masterPresentLightTheme,
  dark: masterPresentDarkTheme,
};

/** Control recipes a design system can choose for Shared Core's own controls. */
export type ProfileControlRecipes = {
  /**
   * `raised` (default) lifts the selected segment in white. `filled` fills it
   * with Ink and white text in a recessed group, for systems whose authority
   * asks for it.
   */
  segments?: "raised" | "filled";
};
