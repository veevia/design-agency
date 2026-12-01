import type { Theme } from "@fluentui/react-components";
import { masterPresentLightTheme } from "../../../foundations/master-present-theme";

/**
 * Field Ops light theme. It starts as a copy of Shared Core's neutral theme:
 * replace the color-* roles and the Fluent brand ramp with values from DESIGN.md.
 */
export const fieldOpsLightTheme: Theme = {
  ...masterPresentLightTheme,
};
