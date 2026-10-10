export default {
  extends: ["stylelint-config-standard"],
  // dist/ is gitignored build output (minified/bundled, not source); the
  // "lint" script's own "**/*.css" glob has no other way to exclude it, so
  // `pnpm lint` fails on any machine that has run `pnpm build` before
  // linting unless stylelint is told to skip it here.
  ignoreFiles: ["**/dist/**"],
  rules: {
    "declaration-property-unit-disallowed-list": {
      "font-size": ["px"],
      "line-height": ["px"],
    },
  },
};
