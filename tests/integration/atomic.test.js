it("keeps typed text between a horizontal rule shortcut and an image", async () => {
  const page = await global.BROWSER.newPage();
  try {
    await page.goto(global.ROOT + "?id=tests--integration");
    await page.waitForSelector('[role="textbox"]');
    await page.click('[role="textbox"]');
    await page.click('[name="IMAGE"]');
    const submit = ".ImageSource button[type=submit]";
    await page.waitForSelector(submit);
    await page.click(submit);
    await page.waitForSelector(".MediaBlock");
    await page.waitForFunction(
      () => document.activeElement?.getAttribute("role") === "textbox",
    );
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.sendCharacter("---");
    await page.keyboard.sendCharacter("**bold**");
    await page.keyboard.press("Space");
    await page.waitForFunction(
      () => {
        const raw = JSON.parse(sessionStorage.getItem("integration:content"));
        return raw?.blocks[1]?.text === "bold ";
      },
      { timeout: 3000 },
    );
    const raw = await page.evaluate(() =>
      JSON.parse(sessionStorage.getItem("integration:content")),
    );
    expect(raw.blocks.map((b) => b.type)).toEqual([
      "atomic",
      "unstyled",
      "atomic",
      "unstyled",
    ]);
    expect(raw.blocks[1].text).toBe("bold ");
    expect(raw.blocks[1].inlineStyleRanges).toEqual([
      { offset: 0, length: 4, style: "BOLD" },
    ]);
    const entities = raw.blocks
      .filter((b) => b.type === "atomic")
      .map((block) => raw.entityMap[block.entityRanges[0].key].type);
    expect(entities).toEqual(["HORIZONTAL_RULE", "IMAGE"]);
  } finally {
    await page.close();
  }
});
