import type { DesignProfile } from "../../../foundations/design-profile";
import { fieldOpsLightTheme } from "./field-ops-theme";

/** Field Ops is light-only until its DESIGN.md defines a dark palette. */
export const profile: DesignProfile = {
  id: "field-ops",
  light: fieldOpsLightTheme,
};

export const fieldOpsProfile = profile;
