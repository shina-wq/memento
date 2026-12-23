import { describe, expect, test } from "vitest";

import { parseEnv } from "./env";

const valid = {
  DATABASE_URL: "postgresql://memento:memento@localhost:5432/memento",
  BETTER_AUTH_SECRET: "a".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3000",
  S3_ENDPOINT: "http://localhost:3900",
  S3_REGION: "garage",
  S3_BUCKET: "memento-audio",
  S3_ACCESS_KEY_ID: "GK123",
  S3_SECRET_ACCESS_KEY: "secret",
};

describe("parseEnv", () => {
  test("returns the variables when they are valid", () => {
    expect(parseEnv({ ...valid, UNRELATED: "ignored" })).toEqual(valid);
  });

  test("lists every invalid variable in one error", () => {
    const parse = () =>
      parseEnv({
        ...valid,
        DATABASE_URL: undefined,
        BETTER_AUTH_SECRET: "too-short",
      });

    expect(parse).toThrow(/DATABASE_URL/);
    expect(parse).toThrow(/BETTER_AUTH_SECRET/);
  });

  test("rejects a malformed URL", () => {
    expect(() => parseEnv({ ...valid, S3_ENDPOINT: "localhost:3900" })).toThrow(
      /S3_ENDPOINT/,
    );
  });
});
