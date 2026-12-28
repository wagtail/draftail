import { defineConfig } from "vite-plus";
export default defineConfig({
  staged: {
    "*.{js,jsx,ts,tsx,md,css,scss,json,yaml,yml,html}": "prettier --write",
    "*.{js,jsx,ts,tsx}": "vp lint --no-error-on-unmatched-pattern",
    "*.scss": "stylelint",
    // Avoid passing staged paths as test filters. CI also builds and runs browser tests.
    "{*.{js,jsx,ts,tsx,snap},package.json,pnpm-lock.yaml,.nvmrc}": () =>
      "vp test run src examples tests/rtl",
  },
  pack: {
    entry: { draftail: "src/index.ts" },
    format: ["cjs", "esm"],
    dts: true,
    outExtensions: ({ format }) => ({
      js: format === "cjs" ? ".cjs.js" : ".esm.js",
      dts: format === "cjs" ? ".d.cts" : ".d.ts",
    }),
  },
  test: {
    // The performance stories mount up to 50 editors in one test.
    testTimeout: 20000,
    globals: true,
    environment: "jsdom",
    include: ["{src,examples,tests}/**/*.test.{js,jsx,ts,tsx}"],
    exclude: ["tests/integration/**"],
    snapshotSerializers: ["enzyme-to-json/serializer"],
    snapshotFormat: { printBasicPrototype: true, escapeString: true },
    setupFiles: ["./tests/environment.js", "./tests/setupTest.js"],
    coverage: { include: ["src/**/*.{ts,tsx}"], reporter: ["text", "lcov"] },
  },
});
