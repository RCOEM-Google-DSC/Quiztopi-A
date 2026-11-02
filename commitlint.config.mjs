/** @type {import('@commitlint/types').UserConfig} */
const config = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // Keep scopes to the areas listed in CONTRIBUTING.md.
    "scope-enum": [
      2,
      "always",
      [
        "auth",
        "play",
        "game",
        "quizzes",
        "results",
        "leaderboard",
        "profile",
        "builder",
        "admin",
        "ui",
        "db",
        "content",
        "api",
        "identity",
        "infra",
        "docker",
        "deploy",
        "tooling",
        "deps",
      ],
    ],
  },
};

export default config;
