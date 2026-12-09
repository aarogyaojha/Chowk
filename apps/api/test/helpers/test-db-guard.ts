export function assertSafeTestDatabaseUri(uri: string | undefined): string {
  if (!uri || uri.trim().length === 0) {
    throw new Error(
      'MONGODB_URI_TEST must be set and must target a database whose name ends with "_test".',
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error(`Invalid MONGODB_URI_TEST "${uri}": must be a valid MongoDB URI.`);
  }

  const dbName = parsed.pathname.replace(/^\/+/, "");
  if (!dbName || !dbName.endsWith("_test")) {
    throw new Error(
      `Refusing to drop or use test database "${dbName || "(none)"}" from MONGODB_URI_TEST: database name must end with "_test".`,
    );
  }

  return uri;
}
