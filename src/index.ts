import postcss from "postcss";
import type { AtRule, Container, Node, PluginCreator, Rule } from "postcss";

const PLUGIN_NAME = "postcss-plugin-hover";
const HOVER_MEDIA_QUERY = "(hover: hover) and (pointer: fine)";
const INDENT = "  ";

interface Options {}

/**
 * Returns the leading whitespace of the last line in a raw formatting string.
 */
function lastLineIndent(raw: string): string {
  const match = raw.match(/\n([^\S\n]*)$/);
  return match?.[1] ?? "";
}

/**
 * Adds one indentation level to the whitespace that follows the last newline
 * of a raw formatting string.
 */
function indentRaw(raw: string, indent: string): string {
  if (!raw.includes("\n")) return raw;
  return raw.replace(/(\n[^\S\n]*)$/, (match) => match + indent);
}

/**
 * Shifts a node and all of its descendants one indentation level to the right.
 */
function shiftIndent(node: Node, indent: string): void {
  if (!node.raws) return;

  if (typeof node.raws.before === "string") {
    node.raws.before = indentRaw(node.raws.before, indent);
  }

  if (typeof node.raws.after === "string") {
    node.raws.after = indentRaw(node.raws.after, indent);
  }

  const container = node as Container;
  if (container.nodes) {
    for (const child of container.nodes) {
      shiftIndent(child, indent);
    }
  }
}

/**
 * Creates a nested rule from the children of the original at-rule.
 */
function createNestedRule(atRule: AtRule, selector: string): Rule {
  const rule = postcss.rule({ selector });
  rule.source = atRule.source;
  rule.raws.semicolon = atRule.raws.semicolon ?? false;

  for (const node of atRule.nodes ?? []) {
    rule.append(node.clone());
  }

  return rule;
}

/**
 * PostCSS plugin that turns `@hover` into an accessible `:focus-visible` rule
 * and a `:hover` rule guarded by a fine-pointer media query.
 */
const postcssPluginHover: PluginCreator<Options> = () => {
  return {
    postcssPlugin: PLUGIN_NAME,
    AtRule: {
      hover(atRule) {
        // An empty @hover block has nothing to copy, so drop it instead of
        // emitting an empty :focus-visible rule and an empty @media block.
        if (!atRule.nodes || atRule.nodes.length === 0) {
          atRule.remove();
          return;
        }

        const before = (atRule.raws.before as string | undefined) ?? "";
        const after = (atRule.raws.after as string | undefined) ?? "";

        // :focus-visible replaces @hover at the same nesting level, so the
        // original indentation can be reused as-is.
        const focusVisibleRule = createNestedRule(atRule, "&:focus-visible");
        focusVisibleRule.raws.before = before;
        focusVisibleRule.raws.after = after;

        // :hover lives one level deeper, inside the @media wrapper.
        const hoverRule = createNestedRule(atRule, "&:hover");
        if (after.includes("\n")) {
          hoverRule.raws.before = `\n${lastLineIndent(before)}${INDENT}`;
          hoverRule.raws.after = `\n${lastLineIndent(after)}${INDENT}`;
          for (const child of hoverRule.nodes ?? []) {
            shiftIndent(child, INDENT);
          }
        } else {
          // The original block was written on a single line, so keep the
          // generated rules on a single line as well.
          hoverRule.raws.before = " ";
          hoverRule.raws.after = " ";
        }

        const mediaRule = postcss.atRule({
          name: "media",
          params: HOVER_MEDIA_QUERY,
        });
        mediaRule.source = atRule.source;
        mediaRule.raws.before = before;
        mediaRule.raws.after = after;
        mediaRule.raws.afterName = " ";
        mediaRule.raws.between = " ";
        mediaRule.append(hoverRule);

        atRule.replaceWith(focusVisibleRule, mediaRule);
      },
    },
  };
};

postcssPluginHover.postcss = true;

export default postcssPluginHover;
