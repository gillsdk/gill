import config from "@gillsdk/config-eslint/base";

/** @type {import("eslint").Linter.Config} */
export default [
  // Codama output (`pnpm codama:generate`) is not hand maintained. Autofix is also unsafe on it:
  // reordering object keys changes the order that instruction accounts are parsed in.
  { ignores: ["src/programs/**/generated/**"] },
  ...config,
];
