"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

test("ships valid CSS custom data for the @hover at-rule", () => {
  const file = path.join(__dirname, "..", "css-data.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));

  assert.equal(data.version, 1.1);
  assert.ok(Array.isArray(data.atDirectives));

  const hover = data.atDirectives.find((directive) => directive.name === "@hover");
  assert.ok(hover, "expected an @hover at-directive entry");
  assert.equal(typeof hover.description, "string");
  assert.ok(hover.description.length > 0);
});
