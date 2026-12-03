import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["cjs", "esm"],
  target: "node18",
  dts: true,
  clean: true,
  sourcemap: true,
  splitting: false,
  esbuildOptions(options, context) {
    // Emit a directly callable CommonJS entry point: `require("pkg")()`.
    if (context.format === "cjs") {
      options.footer = {
        js: "if (module.exports.default) module.exports = module.exports.default;",
      };
    }
  },
});
