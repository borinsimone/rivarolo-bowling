import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import sharp from "sharp";
const browser = await chromium.launch();
try {
  const baseURL = "http://127.0.0.1:5189";
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  page.on("pageerror", console.error);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(async () => {
      document.querySelectorAll("img").forEach((el) => (el.loading = "eager"));
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => i.decode()));
    });
    console.log(width, await page.evaluate(() => document.body.scrollWidth));
    await sharp(await page.screenshot({ fullPage: true }))
      .resize(width > 600 ? 480 : 235)
      .png()
      .toFile(width + ".png");
  }
  await page.click("#menu");
  await page.click('nav a[href="./compleanni.html"]');
  await page.click("main [data-book]");
  assert.equal(await page.inputValue("select[name=activity]"), "Compleanno");
  await page.fill("[name=name]", "TEST STRIKE");
  await page.fill("[name=phone]", "0000000000");
  assert.equal((await page.request.get("/api/admin")).status(), 401);
  assert.equal(
    (await page.request.post("/api/requests", { data: {} })).status(),
    400,
  );
  const response = page.waitForResponse("**/api/requests", { timeout: 4000 });
  await page.click("form button");
  const { id } = await (await response).json();
  assert.ok(id);
  const admin = await browser.newPage({
    baseURL,
    httpCredentials: {
      username: "admin",
      password: fs.readFileSync("data/admin.txt", "utf8").trim(),
    },
  });
  await admin.goto("/gestione");
  const row = admin.locator("article").filter({ hasText: "#" + id + " ·" });
  await row.getByText("Confermata", { exact: true }).click({ timeout: 4000 });
  await row
    .locator("h2")
    .filter({ hasText: "Confermata" })
    .waitFor({ timeout: 4000 });
  assert.equal((await admin.request.delete("/api/admin/" + id)).status(), 204);
  console.log("Booking OK");
} finally {
  await browser.close();
}
