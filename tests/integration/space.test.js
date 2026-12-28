it("inserts one space in an empty block with or without a preceding keypress", async () => {
  const page = await global.BROWSER.newPage();
  try {
    await page.goto(global.ROOT + "?id=tests--integration");
    const box = '[role="textbox"]';
    await page.waitForSelector(box);
    await page.click(box);
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
    await page.click('[name="BOLD"]');
    // Input methods can send text directly without a key event.
    await page.keyboard.sendCharacter(" ");
    await page.keyboard.type("a");
    await page.waitForFunction(
      () => {
        const raw = JSON.parse(sessionStorage.getItem("integration:content"));
        return raw?.blocks[1]?.text.endsWith("a");
      },
      { timeout: 3000 },
    );
    const blocks = await page.evaluate(
      () => JSON.parse(sessionStorage.getItem("integration:content")).blocks,
    );
    expect(blocks.map((b) => b.text)).toEqual([" ", " a"]);
    expect(blocks[1].inlineStyleRanges).toEqual([
      { style: "BOLD", offset: 0, length: 2 },
    ]);
  } finally {
    await page.close();
  }
});
