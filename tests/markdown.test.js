import assert from "node:assert/strict";
import test from "node:test";
import { parseMarkdown } from "../src/lib/markdown.js";

test("parses headings, emphasis, lists and leaves html as text", () => {
  const blocks = parseMarkdown("# Plan\n\nStart **small** and use `cash`.\n\n- Rent\n- Ingredients\n\n<script>alert(1)</script>");
  assert.equal(blocks[0].type, "h");
  assert.equal(blocks[0].inlines[0].text, "Plan");
  assert.equal(blocks[1].type, "p");
  assert.deepEqual(blocks[1].inlines.map((token) => token.type), ["text", "strong", "text", "code", "text"]);
  assert.equal(blocks[2].kind, "ul");
  assert.equal(blocks[2].items.length, 2);
  assert.equal(blocks[3].type, "p");
  assert.match(blocks[3].inlines[0].text, /<script>/);
});
