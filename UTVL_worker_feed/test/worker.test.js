
import test from "node:test";
import assert from "node:assert/strict";
import { parseLimit } from "../src/index.js";

test("default feed limit is 20", () => {
  assert.equal(parseLimit(null), 20);
});

test("accepts valid limits", () => {
  assert.equal(parseLimit("1"), 1);
  assert.equal(parseLimit("20"), 20);
  assert.equal(parseLimit("50"), 50);
});

test("rejects limits outside the allowed range", () => {
  assert.equal(parseLimit("0"), null);
  assert.equal(parseLimit("51"), null);
  assert.equal(parseLimit("-1"), null);
});

test("rejects invalid limit values", () => {
  assert.equal(parseLimit("abc"), null);
  assert.equal(parseLimit("1.5"), null);
  assert.equal(parseLimit(""), null);
});
