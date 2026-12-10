import config from "@gillsdk/config-eslint/base";

/** @type {import("eslint").Linter.Config} */
export default [
  ...config,
  { languageOptions: { globals: { console: "readonly" } } },
  // `describe` and `it` from `node:test` return promises that the runner tracks itself
  { files: ["*.test.mjs"], rules: { "@typescript-eslint/no-floating-promises": "off" } },
];
