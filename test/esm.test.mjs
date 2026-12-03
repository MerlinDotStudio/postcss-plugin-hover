import assert from "node:assert/strict";
import test from "node:test";
import postcss from "postcss";
import hover from "postcss-plugin-hover";

test("works when imported as an ES module", async () => {
  const result = await postcss([hover()]).process(
    ".button { @hover { color: red; } }",
    { from: undefined },
  );

  assert.match(result.css, /&:focus-visible/);
  assert.match(result.css, /@media \(hover: hover\) and \(pointer: fine\)/);
});
