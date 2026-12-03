# PostCSS Hover

[PostCSS](https://github.com/postcss/postcss) plugin that adds an accessible alternative to `:hover` for touch devices and keyboards.

`@hover` is replaced with two rules at the same position:

- a `:focus-visible` rule, so keyboard users get the same feedback
- a `:hover` rule wrapped in `@media (hover: hover) and (pointer: fine)`, so touch devices never get stuck in a hover state

## Installation

```sh
npm install postcss-plugin-hover
```

`postcss` 8 is a peer dependency. It is normally already installed in your project.

## Usage

```js
// postcss.config.js
module.exports = {
  plugins: {
    "postcss-plugin-hover": {},
  },
};
```

With an ES module config:

```js
// postcss.config.mjs
import hover from "postcss-plugin-hover";

export default {
  plugins: [hover()],
};
```

The plugin emits nested `&` selectors, so use it together with [postcss-nesting](https://github.com/csstools/postcss-plugins/tree/main/plugins/postcss-nesting) (or a toolchain that supports native CSS nesting).

## Example

```css
.button {
  /* ...your css */

  &:active {
    transform: scale(0.95);
  }

  @hover {
    color: var(--button-background);
    border-color: var(--button-background);

    &::after {
      transform: scaleX(1);
    }
  }
}
```

Output:

```css
.button {
  /* ...your css */

  &:active {
    transform: scale(0.95);
  }

  &:focus-visible {
    color: var(--button-background);
    border-color: var(--button-background);

    &::after {
      transform: scaleX(1);
    }
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: var(--button-background);
      border-color: var(--button-background);

      &::after {
        transform: scaleX(1);
      }
    }
  }
}
```

## Editor support

Editors do not know about `@hover` out of the box, so the built-in CSS language service reports `Unknown at rule @hover`. The package ships CSS custom data that teaches supported editors about the at-rule.

### VS Code

Add the custom data file to your workspace settings:

```json
// .vscode/settings.json
{
  "css.customData": ["./node_modules/postcss-plugin-hover/css-data.json"],
  "scss.customData": ["./node_modules/postcss-plugin-hover/css-data.json"],
  "less.customData": ["./node_modules/postcss-plugin-hover/css-data.json"]
}
```

Only the entry for the language you use is required. In a monorepo or when using a package manager with a nested `node_modules`, adjust the path accordingly.

If you would rather silence all unknown at-rule warnings instead of describing this one, set `"css.lint.unknownAtRules": "ignore"`. Using the custom data file is recommended because it keeps warnings for genuinely unknown at-rules.

### Stylelint

If you use [`at-rule-no-unknown`](https://stylelint.io/user-guide/rules/at-rule-no-unknown), allow `hover`:

```json
{
  "rules": {
    "at-rule-no-unknown": [true, { "ignoreAtRules": ["hover"] }]
  }
}
```

### Other editors

JetBrains IDEs and other editors that use the VS Code CSS language service can consume the same `css-data.json` file through their custom CSS data setting.

## API

```js
const hover = require("postcss-plugin-hover");

hover(); // no options
```

ES modules and TypeScript are supported:

```ts
import hover from "postcss-plugin-hover";
```

The package ships type declarations for both the CommonJS and ES module entry points.

## Development

The source lives in `src/index.ts` and is built with [tsup](https://tsup.egoist.dev/) into `dist/`.

```sh
npm install
npm run build      # build dist/index.js, dist/index.mjs and type declarations
npm run typecheck  # type-check the source
npm test           # build and run the test suite
```

## License

MIT
