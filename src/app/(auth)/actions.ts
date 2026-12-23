"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { auth } from "@/lib/auth";
import {
  signInSchema,
  signUpSchema,
  type FieldErrors,
} from "@/lib/validation/auth";

export type AuthFormState = {
  // A problem with the whole form, e.g. wrong email or password.
  error?: string;
  fieldErrors?: FieldErrors;
  // Sent back so the form keeps what the user typed after an error.
  values?: { name?: string; email?: string };
};

function getValues(formData: FormData) {
  return {
    name: formData.get("name")?.toString(),
    email: formData.get("email")?.toString(),
  };
}

export async function signUp(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = getValues(formData);
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  try {
    await auth.api.signUpEmail({
      body: parsed.data,
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) return { error: error.message, values };
    throw error;
  }

  redirect("/dashboard");
}

export async function signIn(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = getValues(formData);
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  try {
    await auth.api.signInEmail({
      body: parsed.data,
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) return { error: error.message, values };
    throw error;
  }

  redirect("/dashboard");
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/sign-in");
}
