import { describe, expect, test } from "vitest";
import { z } from "zod";

import { signInSchema, signUpSchema } from "./auth";

function fieldErrors(schema: z.ZodType, input: unknown) {
  const result = schema.safeParse(input);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
}

describe("signInSchema", () => {
  test("accepts an email and password, trimming the email", () => {
    const result = signInSchema.parse({
      email: "  ama@example.com ",
      password: "secret",
    });
    expect(result.email).toBe("ama@example.com");
  });

  test("asks for missing fields", () => {
    expect(fieldErrors(signInSchema, { email: "", password: "" })).toEqual({
      email: ["Enter your email."],
      password: ["Enter your password."],
    });
  });

  test("rejects a malformed email", () => {
    expect(
      fieldErrors(signInSchema, { email: "not-an-email", password: "x" }),
    ).toEqual({ email: ["Enter a valid email address."] });
  });
});

describe("signUpSchema", () => {
  const valid = {
    name: "Ama",
    email: "ama@example.com",
    password: "long-enough",
  };

  test("accepts valid details", () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true);
  });

  test("rejects a blank name", () => {
    expect(fieldErrors(signUpSchema, { ...valid, name: "   " })).toEqual({
      name: ["Enter your name."],
    });
  });

  test("enforces password length", () => {
    expect(fieldErrors(signUpSchema, { ...valid, password: "short" })).toEqual({
      password: ["Use at least 8 characters."],
    });
    expect(
      fieldErrors(signUpSchema, { ...valid, password: "x".repeat(129) }),
    ).toEqual({ password: ["Use 128 characters or fewer."] });
  });
});
