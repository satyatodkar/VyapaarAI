import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const rules = readFileSync(new URL("../firestore.rules", import.meta.url), "utf8");
const fn = readFileSync(new URL("../functions/index.js", import.meta.url), "utf8");

test("business reads use resource.data so owner list queries are allowed", () => {
  assert.match(rules, /allow read: if signedIn\(\) && resource\.data\.ownerId == request\.auth\.uid;/);
  assert.match(rules, /allow delete: if false;/);
  assert.match(rules, /match \/usage\/\{userId\}/);
  assert.match(rules, /function ownsBusiness\(businessId\)/);
});

test("the callable enforces app check, a daily cap and a token limit", () => {
  assert.match(fn, /enforceAppCheck: true/);
  assert.match(fn, /maxInstances: 5/);
  assert.match(fn, /maxOutputTokens: MAX_OUTPUT_TOKENS/);
  assert.match(fn, /email_verified/);
  assert.match(fn, /DAILY_LIMIT = 30/);
  assert.match(fn, /systemInstruction/);
  assert.match(fn, /recursiveDelete/);
});
