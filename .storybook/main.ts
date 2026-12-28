import { readFileSync } from "node:fs";

import type { StorybookConfig } from "@storybook/react-vite";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const key = "d23c29a928fe4d89bda46b0291914c9c";
export default {
  stories: ["../examples/**/*.story.tsx"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  staticDirs: ["../public"],
  typescript: { reactDocgen: false },
  viteFinal(config, { configType }) {
    config.define = {
      ...config.define,
      EMBEDLY_API_KEY: JSON.stringify(
        configType === "PRODUCTION" ? key : process.env.EMBEDLY_API_KEY || key,
      ),
      PKG_VERSION: JSON.stringify(pkg.version),
      SVG_ICONS: JSON.stringify(
        readFileSync("examples/constants/icons.svg", "utf8"),
      ),
    };
    return config;
  },
} satisfies StorybookConfig;
