const baseProject = {
  moduleFileExtensions: ["js", "json", "ts"],
  transform: {
    "^.+\\.(t|j)s$": ["ts-jest", { tsconfig: "tsconfig.json", allowJs: true }],
  },
  transformIgnorePatterns: [
    "node_modules/.pnpm/(?!(mongodb|bson|mongoose|kareem|mpath|mquery|sift|@nestjs\\+mongoose)@)",
  ],
  testEnvironment: "node",
};

/** @type {import('jest').Config} */
module.exports = {
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/**/*.spec.ts",
    "!src/**/*.module.ts",
    "!src/**/*.dto.ts",
    "!src/**/*.schema.ts",
    "!src/main.ts",
    "!src/scripts/**",
  ],
  coverageDirectory: "<rootDir>/coverage",
  coverageReporters: ["text", "lcov"],
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 62,
      functions: 88,
      lines: 85,
    },
    "./src/permissions/": {
      lines: 90,
      branches: 90,
    },
    "./src/auth/guards/": {
      lines: 90,
      branches: 90,
    },
    "./src/auth/refresh-token.service.ts": {
      lines: 90,
      branches: 90,
    },
    "./src/common/filters/all-exceptions.filter.ts": {
      lines: 90,
      branches: 90,
    },
    "./src/settings/settings.service.ts": {
      lines: 90,
      branches: 90,
    },
    "./src/auth/registration.service.ts": {
      lines: 90,
      branches: 90,
    },
    "./src/auth/otp.service.ts": {
      lines: 90,
      branches: 90,
    },
    "./src/sms/": {
      lines: 90,
      branches: 90,
    },
    "./src/shops/shops.service.ts": {
      lines: 85,
      branches: 85,
    },
    "./src/shops/": {
      lines: 85,
      branches: 85,
    },
  },
  projects: [
    {
      ...baseProject,
      displayName: "unit",
      testMatch: ["<rootDir>/src/**/*.spec.ts", "<rootDir>/test/helpers/**/*.spec.ts"],
    },
    {
      ...baseProject,
      displayName: "integration",
      testMatch: ["<rootDir>/test/integration/**/*.int-spec.ts"],
      setupFiles: ["<rootDir>/test/setup-env.cjs"],
    },
    {
      ...baseProject,
      displayName: "e2e",
      testMatch: ["<rootDir>/test/e2e/**/*.e2e-spec.ts"],
      setupFiles: ["<rootDir>/test/setup-env.cjs"],
    },
  ],
};
