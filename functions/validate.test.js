import assert from "node:assert/strict";
import test from "node:test";
import {
  InputError,
  assertBusinessId,
  buildContents,
  buildSystemInstruction,
  businessContextFromDoc,
  validateAskInput
} from "./validate.js";

test("accepts a message and applies defaults", () => {
  const parsed = validateAskInput({ message: "Hello there" });
  assert.equal(parsed.language, "en");
  assert.equal(parsed.task, "chat");
  assert.equal(parsed.businessId, null);
  assert.deepEqual(parsed.history, []);
  assert.equal(parsed.message, "Hello there");
});

test("rejects a non-string or slash-containing business id", () => {
  assert.throws(() => validateAskInput({ message: "Hello there", businessId: "a/b" }), InputError);
  assert.throws(() => validateAskInput({ message: "Hello there", businessId: { id: "abc" } }), InputError);
  assert.throws(() => assertBusinessId("biz/1"), InputError);
  assert.equal(assertBusinessId("AbC123"), "AbC123");
});

test("maps assistant history into model turns and keeps the user message separate", () => {
  const parsed = validateAskInput({
    message: "make it cheaper",
    language: "hi",
    task: "plan",
    history: [
      { role: "user", text: "Plan a snack business" },
      { role: "assistant", text: "Start with a small menu." }
    ]
  });
  assert.equal(parsed.history[1].role, "model");
  const contents = buildContents(parsed.history, "{}", parsed.message);
  assert.equal(contents[0].role, "user");
  assert.equal(contents[1].role, "model");
  assert.equal(contents[2].role, "user");
  assert.match(contents[2].parts[0].text, /make it cheaper/);
  const instruction = buildSystemInstruction(parsed.languageName, parsed.taskText);
  assert.match(instruction, /Hindi/);
  assert.doesNotMatch(instruction, /make it cheaper/);
  assert.doesNotMatch(instruction, /snack business/);
});

test("rejects history that does not alternate or is too large", () => {
  assert.throws(() => validateAskInput({
    message: "Hello there",
    history: [
      { role: "assistant", text: "I started" }
    ]
  }), InputError);
  assert.throws(() => validateAskInput({
    message: "Hello there",
    history: [
      { role: "user", text: "One" },
      { role: "user", text: "Two" }
    ]
  }), InputError);
  assert.throws(() => validateAskInput({
    message: "Hello there",
    history: new Array(9).fill({ role: "user", text: "Hi" })
  }), InputError);
});

test("clips business fields before they enter the prompt", () => {
  const context = JSON.parse(businessContextFromDoc({
    name: "A".repeat(200),
    category: "Food",
    stage: "idea",
    budget: 15000,
    currency: "INR",
    location: { city: "Pune", state: "Maharashtra", extra: "ignore me" },
    goals: "G".repeat(800)
  }));
  assert.equal(context.name.length, 100);
  assert.equal(context.goals.length, 500);
  assert.equal(context.location.city, "Pune");
  assert.equal(context.extra, undefined);
});
