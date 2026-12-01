import type { StorybookConfig } from "@storybook/react-vite";

const fluentUiV9Url =
  process.env.FLUENT_UI_V9_STORYBOOK_URL ??
  "https://storybooks.fluentui.dev/react/";
const fluentChartsUrl =
  process.env.FLUENT_CHARTS_STORYBOOK_URL ??
  "https://storybooks.fluentui.dev/charts/";
const fluentIconsUrl =
  process.env.FLUENT_ICONS_STORYBOOK_URL ??
  "https://microsoft.github.io/fluentui-system-icons/";

const config: StorybookConfig = {
  stories: [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)",
  ],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  staticDirs: ["../static"],
  docs: {
    defaultName: "Docs",
  },
  // Local tabs often open the dev server as 127.0.0.1; allow both loopback names.
  viteFinal: async (viteConfig) => ({
    ...viteConfig,
    build: {
      ...viteConfig.build,
      // Storybook's static documentation iframe and axe-core bundles exceed Vite's 500 KB app default.
      chunkSizeWarningLimit: 1200,
    },
    server: {
      ...viteConfig.server,
      allowedHosts: ["127.0.0.1", "localhost"],
    },
  }),
  refs: {
    "fluent-ui-v9": {
      title: "Fluent UI React v9",
      url: fluentUiV9Url,
      expanded: true,
      sourceUrl: "https://github.com/microsoft/fluentui",
    },
    "fluent-charts-v9": {
      title: "Fluent UI Charts v9",
      url: fluentChartsUrl,
      expanded: false,
      sourceUrl: "https://github.com/microsoft/fluentui",
    },
    "fluent-system-icons": {
      title: "Fluent System Icons",
      url: fluentIconsUrl,
      expanded: false,
      sourceUrl: "https://github.com/microsoft/fluentui-system-icons",
    },
  },
};

export default config;
