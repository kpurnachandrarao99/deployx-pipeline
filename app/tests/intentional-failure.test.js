
const { test } = require("node:test");
const assert = require("node:assert/strict");

test("Intentional CI failure demonstration", () => {
  assert.equal(1, 2);
});
