describe("/storybook/", () => {
  let page;
  beforeAll(async () => {
    page = await global.BROWSER.newPage();
    await page.goto(`${global.ROOT}?id=tests--integration`);
    await page.waitForSelector('[role="textbox"]');

    await page.addScriptTag({ path: require.resolve("axe-core") });
  });

  it("loads", async () => {
    const text = await page.evaluate(() => document.body.textContent);
    expect(text).toContain("Write here…");
  });

  it("a11y", async () => {
    const result = await page.evaluate(
      () =>
        new Promise((resolve) => {
          window.axe.run(
            {
              rules: {
                "aria-input-field-name": { enabled: false },
                "page-has-heading-one": { enabled: false },
              },
            },
            (err, results) => {
              if (err) throw err;
              resolve(results);
            },
          );
        }),
    );
    expect(result.violations).toEqual([]);
  });

  describe("Wagtail features", () => {
    /* eslint-disable no-await-in-loop */
    beforeEach(async () => {
      // Single-word removal.
      await page.type('[role="textbox"]', "");
      for (let i = 0; i < 10; i += 1) {
        await page.keyboard.press("Backspace");
      }
    });

    it("BOLD", async () => {
      await page.type('[role="textbox"]', "Bold");
      await page.keyboard.down("ShiftLeft");
      for (let i = 0; i < "Bold".length; i += 1) {
        await page.keyboard.press("ArrowLeft");
      }
      await page.click('[name="BOLD"]');
      await page.keyboard.up("ShiftLeft");
      await page.keyboard.press("ArrowRight");
      await new Promise((resolve) => setTimeout(resolve, 150));
      const content = await page.evaluate(() =>
        JSON.parse(window.sessionStorage.getItem("integration:content")),
      );
      content.blocks.forEach((b) => delete b.key);
      expect(content.blocks).toMatchSnapshot();
    });

    it("header-three", async () => {
      await page.type('[role="textbox"]', "### H3");
      await new Promise((resolve) => setTimeout(resolve, 150));
      const content = await page.evaluate(() =>
        JSON.parse(window.sessionStorage.getItem("integration:content")),
      );
      content.blocks.forEach((b) => delete b.key);
      expect(content.blocks).toMatchSnapshot();
    });

    it("unordered-list-item", async () => {
      await page.type('[role="textbox"]', "* UL");
      await new Promise((resolve) => setTimeout(resolve, 150));
      const content = await page.evaluate(() =>
        JSON.parse(window.sessionStorage.getItem("integration:content")),
      );
      content.blocks.forEach((b) => delete b.key);
      expect(content.blocks).toMatchSnapshot();
    });

    it("HORIZONTAL_RULE", async () => {
      await page.type('[role="textbox"]', "---");
      await new Promise((resolve) => setTimeout(resolve, 150));
      const content = await page.evaluate(() =>
        JSON.parse(window.sessionStorage.getItem("integration:content")),
      );
      content.blocks.forEach((b) => delete b.key);
      expect(content).toMatchSnapshot();
      await page.keyboard.press("Backspace");
    });

    it("BR", async () => {
      await page.type('[role="textbox"]', "Hel");
      await page.keyboard.down("ShiftLeft");
      await page.keyboard.press("Enter");
      await page.keyboard.up("ShiftLeft");
      await page.type('[role="textbox"]', "lo");
      await new Promise((resolve) => setTimeout(resolve, 150));
      const content = await page.evaluate(() =>
        JSON.parse(window.sessionStorage.getItem("integration:content")),
      );
      content.blocks.forEach((b) => delete b.key);
      expect(content).toMatchSnapshot();
    });

    it("IMAGE", async () => {
      await page.click('[name="IMAGE"]');
      await page.waitForFunction(() =>
        document.activeElement.matches(".modal input"),
      );
      await page.type(".modal input", "/static/example-lowres-image.jpg");
      await page.keyboard.press("Enter");
      await new Promise((resolve) => setTimeout(resolve, 150));
      const content = await page.evaluate(() =>
        JSON.parse(window.sessionStorage.getItem("integration:content")),
      );
      content.blocks.forEach((b) => delete b.key);
      expect(content).toMatchSnapshot();
    });

    it("LINK", async () => {
      await page.type('[role="textbox"]', "Link");
      await page.keyboard.down("ShiftLeft");
      for (let i = 0; i < "Link".length; i += 1) {
        await page.keyboard.press("ArrowLeft");
      }
      await page.keyboard.up("ShiftLeft");
      await page.click('[name="LINK"]');
      await page.waitForFunction(() =>
        document.activeElement.matches(".modal input"),
      );
      await page.type(".modal input", "http://www.example.com/");
      await page.keyboard.press("Enter");
      await new Promise((resolve) => setTimeout(resolve, 150));
      const content = await page.evaluate(() =>
        JSON.parse(window.sessionStorage.getItem("integration:content")),
      );
      content.blocks.forEach((b) => delete b.key);
      expect(content).toMatchSnapshot();
    });
  });
});
