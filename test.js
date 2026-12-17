import test from "node:test";
import assert from "node:assert/strict";
import { slots } from "./slots.js";
test("chiusure e orari passati", () => {
  const now = "2026-12-17 22:30";
  assert.deepEqual(slots("2026-12-17", now), ["23:00", "23:30"]);
  for (const d of ["16", "21", "22"])
    assert.deepEqual(slots("2026-12-" + d, now), []);
  assert.equal(slots("2026-12-19", now).length, 7);
});
