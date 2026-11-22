import assert from "node:assert/strict";
import test from "node:test";
import { cleanGeminiKey } from "./gemini.ts";

test("a pasted key is kept and a short or messy one is dropped", () => {
  assert.equal(cleanGeminiKey("  AIzaSyA1234567890abcdefghi  "), "AIzaSyA1234567890abcdefghi");
  assert.equal(cleanGeminiKey("nope"), "");
  assert.equal(cleanGeminiKey("has a space in the middle of it"), "");
});
