import { assertSafeTestDatabaseUri } from "./test-db-guard";

describe("assertSafeTestDatabaseUri", () => {
  it("accepts URIs whose database name ends with _test", () => {
    expect(assertSafeTestDatabaseUri("mongodb://localhost:27017/chowk_test")).toBe(
      "mongodb://localhost:27017/chowk_test",
    );
    expect(
      assertSafeTestDatabaseUri("mongodb://localhost:27017/chowk_ci_test?retryWrites=true"),
    ).toBe("mongodb://localhost:27017/chowk_ci_test?retryWrites=true");
  });

  it("rejects missing or empty MONGODB_URI_TEST", () => {
    expect(() => assertSafeTestDatabaseUri(undefined)).toThrow(/MONGODB_URI_TEST must be set/);
    expect(() => assertSafeTestDatabaseUri("")).toThrow(/MONGODB_URI_TEST must be set/);
    expect(() => assertSafeTestDatabaseUri("   ")).toThrow(/MONGODB_URI_TEST must be set/);
  });

  it("rejects URIs whose database name does not end with _test", () => {
    expect(() => assertSafeTestDatabaseUri("mongodb://localhost:27017/chowk")).toThrow(
      /must end with "_test"/,
    );
    expect(() => assertSafeTestDatabaseUri("mongodb://localhost:27017/")).toThrow(
      /must end with "_test"/,
    );
    expect(() => assertSafeTestDatabaseUri("mongodb://localhost:27017/chowk_prod")).toThrow(
      /must end with "_test"/,
    );
  });

  it("rejects malformed URIs", () => {
    expect(() => assertSafeTestDatabaseUri("not-a-uri")).toThrow(/Invalid MONGODB_URI_TEST/);
  });
});
