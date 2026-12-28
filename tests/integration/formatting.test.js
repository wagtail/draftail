import * as hegel from "@hegeldev/hegel";
import * as g from "@hegeldev/hegel/generators";

// A new tab gives each shrunk example its own selection, storage and undo history.
it(
  "toolbar toggles change only the selected suffix and survive a reload",
  () =>
    hegel.testAsync(
      async (tc) => {
        const prefix = tc.draw(g.sampledFrom(["", "abc", "head ", "12345"]));
        const count = tc.draw(g.integers({ minValue: 1, maxValue: 8 }));
        const text = prefix + "x".repeat(count);
        const toggles = tc.draw(
          g.arrays(g.sampledFrom(["BOLD", "ITALIC"]), {
            minSize: 1,
            maxSize: 5,
          }),
        );
        const active = new Set();
        const page = await global.BROWSER.newPage();
        try {
          await page.goto(global.ROOT + "?id=tests--integration");
          const box = '[role="textbox"]';
          await page.waitForSelector(box);
          await page.type(box, text);
          await page.keyboard.down("Shift");
          for (let i = 0; i < count; i++)
            await page.keyboard.press("ArrowLeft");
          await page.keyboard.up("Shift");
          for (const style of toggles) {
            await page.click('[name="' + style + '"]');
            if (active.has(style)) active.delete(style);
            else active.add(style);
            await page.waitForFunction(
              (expected) => {
                const raw = JSON.parse(
                  sessionStorage.getItem("integration:content"),
                );
                return (
                  raw?.blocks[0].inlineStyleRanges
                    .map((r) => r.style)
                    .sort()
                    .join() === expected
                );
              },
              { timeout: 2000 },
              [...active].sort().join(),
            );
            const blocks = await page.evaluate(
              () =>
                JSON.parse(sessionStorage.getItem("integration:content"))
                  .blocks,
            );
            expect(blocks).toHaveLength(1);
            expect(blocks[0].text).toBe(text);
            expect(blocks[0].inlineStyleRanges).toEqual(
              expect.arrayContaining(
                [...active].map((style) => ({
                  style,
                  offset: prefix.length,
                  length: count,
                })),
              ),
            );
          }
          await page.reload();
          await page.waitForSelector(box);
          expect(await page.$eval(box, (el) => el.textContent)).toBe(text);
          const css = await page.$eval("[data-text=true]:last-child", (el) => {
            const last = Array.from(
              el.closest("[data-block]").querySelectorAll("[data-text]"),
            ).pop();
            const { fontWeight, fontStyle } = getComputedStyle(last);
            return {
              bold: Number(fontWeight) >= 600,
              italic: fontStyle === "italic",
            };
          });
          expect(css).toEqual({
            bold: active.has("BOLD"),
            italic: active.has("ITALIC"),
          });
        } finally {
          await page.close();
        }
      },
      { testCases: 12, suppressHealthCheck: [hegel.HealthCheck.TooSlow] },
    ),
  90000,
);
