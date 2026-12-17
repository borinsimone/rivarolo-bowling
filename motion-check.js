import { chromium } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
const browser = await chromium.launch();
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    await page.goto(process.argv[2] || "http://127.0.0.1:5189/");
    const scroll = async (y) => {
      await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
      await page.waitForTimeout(140);
    };
    const drift = (selector) =>
      page
        .locator(selector)
        .first()
        .evaluate((e) => parseFloat(e.style.getPropertyValue("--drift")) || 0);
    await scroll(200);
    assert.ok((await drift(".hero img")) > 0);
    if (width === 390) assert.ok((await drift(".hero img")) <= 15);
    const y = await page
      .locator(".pair")
      .first()
      .evaluate((e) => e.getBoundingClientRect().top + scrollY);
    await scroll(y - 100);
    await page.waitForSelector(".pair b.enter", { timeout: 3000 });
    await page.waitForTimeout(800);
    assert.ok((await drift(".pair img")) !== 0);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width
    );
    const bounds = await page.locator("main").boundingBox();
    assert.equal(bounds.width, width);
    assert.equal(bounds.x, 0);
    const header = await page.locator("header").boundingBox();
    assert.equal(header.width, width);
    if (width >= 1200) {
      const logo = await page.locator("header .brand").boundingBox();
      const book = await page.locator("header [data-book]").boundingBox();
      assert.equal(logo.x, (width - 1024) / 2);
      assert.equal(book.x + book.width - logo.x, 1024);
    }
    await sharp(await page.screenshot())
      .resize(width > 600 ? 540 : 240)
      .png()
      .toFile("motion" + width + ".png");
    await scroll(y + 200);
    assert.ok((await drift(".pair img")) > 0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await scroll(0);
    assert.equal(await drift(".hero img"), 0);
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
    console.log(width, "motion OK");
  }
} finally {
  await browser.close();
}
