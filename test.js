import test from "node:test";
import assert from "node:assert/strict";
import { slots } from "./slots.js";
import { readFileSync, readdirSync } from "node:fs";

test("Solo icone SVG nei sorgenti dell'interfaccia", () => {
  const symbols =
    /[\p{Extended_Pictographic}\p{Emoji_Presentation}\u2190-\u21ff\uFE0F\u20E3]/u;
  for (const file of readdirSync(".").filter((name) =>
    /\.(html|js|css)$/.test(name)
  )) {
    assert.doesNotMatch(readFileSync(file, "utf8"), symbols, file);
  }
});
test("chiusure e orari passati", () => {
  const now = "2026-12-17 22:30";
  assert.deepEqual(slots("2026-12-17", now), ["23:00", "23:30"]);
  for (const d of ["16", "21", "22"])
    assert.deepEqual(slots("2026-12-" + d, now), []);
  assert.equal(slots("2026-12-19", now).length, 7);
});
