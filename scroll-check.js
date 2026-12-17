import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
const url = process.argv[2] || "http://127.0.0.1:5189/";
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 820 },
      isMobile: width === 390,
    });
    page.setDefaultTimeout(5000);
    const readings = {};
    async function read(key) {
      await page.waitForTimeout(900);
      readings[key] = await page.evaluate(() => scrollY);
    }
    await page.goto(url);
    await read("start");
    await page
      .locator(".pair")
      .first()
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(150);
    await page.reload();
    await read("reload");
    await page.goto(url + "index.html#giochi");
    await read("oldLink");
    await page.reload();
    await read("reloadHash");
    console.log(width, readings);
    assert.deepEqual(Object.values(readings), [0, 0, 0, 0]);
    if (width === 390) await page.click("#menu");
    await page.click("nav a:first-child");
    await read("activity");
    assert.ok(readings.activity > 300);
    await page.click('a[href="./biliardo.html"]');
    await page.waitForURL("**/biliardo.html");
    await page.goBack();
    await read("back");
    assert.ok(readings.back > 300);
    await page.goto(url + "index.html#info");
    await read("prices");
    assert.ok(readings.prices > readings.activity);
    await page.close();
  }
} finally {
  await browser.close();
}
