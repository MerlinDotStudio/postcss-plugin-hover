"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const postcss = require("postcss");
const hover = require("postcss-plugin-hover");

/**
 * @param {string} input
 * @returns {Promise<string>}
 */
async function process(input) {
  const result = await postcss([hover()]).process(input, { from: undefined });
  return result.css;
}

test("generates :focus-visible and guarded :hover rules", async () => {
  const input = `.button {
  @hover {
    color: red;
  }
}
`;

  assert.equal(
    await process(input),
    `.button {
  &:focus-visible {
    color: red;
  }
  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: red;
    }
  }
}
`,
  );
});

test("clones nested nodes into both generated rules", async () => {
  const input = `.button {
  @hover {
    color: red;

    &::after {
      transform: scaleX(1);
    }
  }
}
`;

  assert.equal(
    await process(input),
    `.button {
  &:focus-visible {
    color: red;

    &::after {
      transform: scaleX(1);
    }
  }
  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: red;

      &::after {
        transform: scaleX(1);
      }
    }
  }
}
`,
  );
});

test("keeps single-line @hover blocks on a single line", async () => {
  const input = `.button { @hover { color: red; } }`;

  assert.equal(
    await process(input),
    `.button { &:focus-visible { color: red; } @media (hover: hover) and (pointer: fine) { &:hover { color: red; } } }`,
  );
});

test("handles multiple @hover blocks in the same parent", async () => {
  const input = `.button {
  @hover {
    color: red;
  }

  @hover {
    color: blue;
  }
}
`;

  const css = await process(input);

  assert.equal(css.match(/&:focus-visible/g)?.length, 2);
  assert.equal(css.match(/&:hover/g)?.length, 2);
  assert.equal(css.match(/@media \(hover: hover\) and \(pointer: fine\)/g)?.length, 2);
});

test("removes an empty @hover block", async () => {
  const input = `.button {
  @hover {
  }
}
`;

  assert.equal(
    await process(input),
    `.button {
}
`,
  );
});

test("leaves unrelated at-rules untouched", async () => {
  const input = `.button {
  @media (min-width: 40rem) {
    color: red;
  }
}
`;

  assert.equal(await process(input), input);
});

test("accepts plugin options without changing behavior", async () => {
  const result = await postcss([hover({})]).process(
    ".button { @hover { color: red; } }",
    { from: undefined },
  );

  assert.match(result.css, /&:focus-visible/);
  assert.match(result.css, /@media \(hover: hover\) and \(pointer: fine\)/);
});
