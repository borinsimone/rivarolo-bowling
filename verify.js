import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    baseURL: process.argv[2] || "http://127.0.0.1:5189/",
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(7000);
  for (const width of [1280, 360]) {
    await page.setViewportSize({ width, height: 800 });
    for (const name of [
      "biliardo",
      "ping-pong",
      "sala-giochi",
      "bar",
      "bowling",
      "compleanni",
    ]) {
      await page.goto("./");
      await page
        .locator('main a[href="./' + name + '.html"]')
        .first()
        .click();
      await page.waitForURL("**/" + name + ".html");
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((img) => img.decode()));
      });
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
        name
      );
      const bounds = await page.locator("main").boundingBox();
      assert.equal(bounds.width, Math.min(1024, width));
      assert.equal(bounds.x, (width - bounds.width) / 2);
      if (name === "compleanni" || name === "biliardo")
        await sharp(await page.screenshot({ fullPage: true }))
          .resize(width > 600 ? 450 : 210)
          .png()
          .toFile(name + width + ".png");
    }
    await page.fill("#guests", "10");
    assert.equal(await page.textContent("output"), "120 €");
    await page.click("main [data-book]");
    assert.equal(await page.inputValue("[name=people]"), "10");
    if (process.argv[2]) {
      await page.fill("[name=name]", "Test");
      await page.fill("[name=phone]", "0000000000");
      await page.click("form button");
      await page.waitForSelector('a[href^="mailto:"]');
    }
    console.log(width, "OK");
  }
} finally {
  await browser.close();
}
