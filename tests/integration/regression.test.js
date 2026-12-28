import path from "path";
import fs from "fs";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const normalizePath = path.join(__dirname, "normalize-rendering.css");
const normalizeRendering = fs.readFileSync(normalizePath, "utf-8");

describe("regression", () => {
  let page;
  beforeAll(async () => {
    page = await global.BROWSER.newPage();
    await page.goto(`${global.ROOT}?id=draftail--simple`);

    await page.waitForSelector('[role="textbox"]');
    await page.addStyleTag({ content: normalizeRendering });
  });

  describe("simple editor", () => {
    it("renders", async () => {
      await page.type('[role="textbox"]', "Hello");
      await page.keyboard.press("Enter");
      await page.type('[role="textbox"]', "- ");
      await page.type('[role="textbox"]', "World");

      const clip = await page.evaluate(() =>
        document
          .querySelector("#storybook-root")
          .getBoundingClientRect()
          .toJSON(),
      );

      const actual = PNG.sync.read(
        Buffer.from(await page.screenshot({ clip })),
      );
      const expected = PNG.sync.read(
        fs.readFileSync(
          path.join(
            __dirname,
            "__image_snapshots__/regression-test-js-regression-simple-editor-renders-1-snap.png",
          ),
        ),
      );
      const { width, height } = expected;
      expect([actual.width, actual.height]).toEqual([width, height]);
      const diff = new PNG({ width, height });
      const changed = pixelmatch(
        expected.data,
        actual.data,
        diff.data,
        width,
        height,
        { threshold: 0.01 },
      );
      // Allow 0.3% variation in font rendering, as in the original baseline.
      const ratio = changed / (width * height);
      if (ratio > 0.003) {
        const dir = path.join(__dirname, "__image_snapshots__/__diff_output__");
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "simple.png"), PNG.sync.write(diff));
      }
      expect(ratio).toBeLessThanOrEqual(0.003);
    });
  });
});
