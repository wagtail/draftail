import { defineConfig } from "vite-plus";
export default defineConfig({
  test: {
    globals: true,
    include: process.env.BOMBADIL
      ? ["tests/integration/bombadil.test.js"]
      : ["tests/integration/*.test.js"],
    exclude: process.env.BOMBADIL ? [] : ["**/bombadil.test.js"],
    setupFiles: ["tests/integration/setup.js"],
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 30000,
    snapshotFormat: { printBasicPrototype: true, escapeString: true },
  },
});
