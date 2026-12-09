export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [2, "always", ["feat", "fix", "docs", "refactor", "test", "chore", "perf", "ci"]],
    "scope-enum": [2, "always", ["web", "api", "shared", "docs", "repo", "deps", "ci"]],
  },
};
