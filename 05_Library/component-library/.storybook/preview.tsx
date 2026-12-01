import type { Preview } from "@storybook/react-vite";
import { MINIMAL_VIEWPORTS } from "storybook/viewport";
import { sharedCoreProfile, type DesignProfile } from "../src/foundations/design-profile";
import {
  WorkspaceProvider,
  type WorkspaceThemeMode,
} from "../src/foundations/WorkspaceProvider";
import registry from "../component-registry.json";
import "../src/fonts.css";
import "../src/styles.css";
import { layoutGate } from "./layout-gate";
import { StoryDocsPage } from "./StoryDocsPage";
import "./test-bridges";
import { visualSnapshot } from "./visual-snapshot";

// Each product system exports its profile from src/systems/<id>/foundations/profile.ts;
// the host discovers them, so adding a system needs no change here.
const productProfiles = import.meta.glob<{ profile: DesignProfile }>(
  "../src/systems/*/foundations/profile.ts",
  { eager: true },
);
const profiles = new Map<string, DesignProfile>([
  [sharedCoreProfile.id, sharedCoreProfile],
  ...Object.values(productProfiles).map(
    ({ profile }) => [profile.id, profile] as [string, DesignProfile],
  ),
]);

const preview: Preview = {
  tags: ["autodocs"],
  globalTypes: {
    colorMode: {
      description: "Color mode for systems that support it",
      toolbar: {
        title: "Color mode",
        icon: "contrast",
        items: [
          { value: "default", title: "System default" },
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    colorMode: "default",
  },
  afterEach: [layoutGate, visualSnapshot],
  decorators: [
    (Story, context) => {
      const system = registry.systems.find((candidate) =>
        context.title.startsWith(`${candidate.storyPrefix}/`),
      );
      const profile =
        profiles.get(system?.designProfile ?? context.parameters.designProfile) ??
        sharedCoreProfile;
      // A requested mode (toolbar or the dark test pass) applies only where the
      // system supports it; ClientSystem, for example, is light-only.
      const supported: string[] = system?.colorModes ?? ["light"];
      const requested =
        globalThis.__workspaceColorMode ??
        (context.globals.colorMode !== "default" ? context.globals.colorMode : undefined);
      const mode = (
        requested && supported.includes(requested)
          ? requested
          : (system?.colorMode ?? context.parameters.colorMode ?? "light")
      ) as WorkspaceThemeMode;

      return (
        <WorkspaceProvider mode={mode} profile={profile}>
          <Story />
        </WorkspaceProvider>
      );
    },
  ],
  parameters: {
    layout: "padded",
    docs: {
      page: StoryDocsPage,
    },
    options: {
      storySort: {
        method: "alphabetical",
        order: [
          "Workspace",
          ["Overview", ["Agent OS", "Component explorer", "Repository UI inventory", "*"], "*"],
          "Foundations",
          [
            "UI controls by usage",
            "Data visualization (Charts v9)",
            "Icons (Fluent System Icons)",
            "Upstream catalogs",
            ["Fluent UI React v9", "Fluent UI Charts v9", "Fluent System Icons", "*"],
            "*",
          ],
          "Shared Core",
          [
            "Core contracts",
            ["Theme and provider", "Accessibility and responsive", "State and data models", "Wording", "*"],
            "Components",
            [
              "Buttons and actions",
              "Navigation",
              "Inputs and forms",
              "Titles and headers",
              "Cards and containers",
              "Notifications and status",
              "Tables and lists",
              "Data visualization",
              "AI and provenance",
              "*",
            ],
            "Patterns",
            "*",
          ],
          "Design Systems",
          // Every product system, ClientSystem first, uses the same five sections and UI categories.
          [
            "ClientSystem",
            [
              "Design authority",
              ["Overview and quick start", "Design rules (DESIGN.md)", "Critiques and version audit", "Prototype source coverage", "*"],
              "Foundations",
              ["Fluent to ClientSystem bridge", "Colors, typography and spacing", "Copy, numbers and dates", "*"],
              "Components",
              [
                "Buttons and actions",
                "Navigation",
                "Inputs and forms",
                "Titles and headers",
                "Cards and containers",
                "Notifications and status",
                "Tables and lists",
                "Data visualization",
                "AI and provenance",
                "*",
              ],
              "Patterns",
              [
                "Monitoring and queues",
                "Signal feeds",
                "Finding investigation",
                "Case management",
                "External risk",
                "Data lineage and checks",
                "Drawers, sharing and roles",
                "*",
              ],
              "Prototypes",
              ["Relay Dispatch screens", "03_build surface catalog", "*"],
              "*",
            ],
            "*",
            ["Getting started", "Design authority", "Foundations", "Components", "Patterns", "Prototypes", "*"],
          ],
          "*",
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    viewport: {
      options: MINIMAL_VIEWPORTS,
    },
    a11y: {
      test: "error",
    },
  },
};

export default preview;
