it("keeps Enter and text in the image alt field out of the document", async () => {
  const page = await global.BROWSER.newPage();
  try {
    await page.goto(global.ROOT + "?id=tests--integration");
    await page.waitForSelector('[role="textbox"]');
    // Start with an atomic block so a stray Enter would split it in two.
    await page.type('[role="textbox"]', "---");
    await page.waitForSelector(".Draftail-DividerBlock");
    await page.click('[name="IMAGE"]');
    const submit = ".ImageSource button[type=submit]";
    await page.waitForSelector(submit);
    await page.click(submit);
    await page.waitForSelector(".MediaBlock");
    await page.click(".MediaBlock");
    const input = ".ImageBlock__field input";
    await page.waitForSelector(input, { visible: true });
    await page.click(input);
    await page.keyboard.press("Enter");
    expect(await page.$eval(input, (el) => el === document.activeElement)).toBe(
      true,
    );
    await page.keyboard.sendCharacter("こんにちは");
    await page.waitForFunction(
      () => {
        const raw = JSON.parse(sessionStorage.getItem("integration:content"));
        return Object.values(raw?.entityMap ?? {}).some(
          (entity) => entity.data.alt === "こんにちは",
        );
      },
      { timeout: 3000 },
    );
    await page.keyboard.press("Escape");
    await page.waitForSelector(input, { hidden: true });
    const blocks = await page.evaluate(
      () => JSON.parse(sessionStorage.getItem("integration:content")).blocks,
    );
    expect(blocks.map((b) => b.type)).toEqual([
      "atomic",
      "unstyled",
      "atomic",
      "unstyled",
    ]);
    for (const block of blocks.filter((b) => b.type === "atomic")) {
      expect(block.text).toBe(" ");
      expect(block.entityRanges).toHaveLength(1);
    }
  } finally {
    await page.close();
  }
});
