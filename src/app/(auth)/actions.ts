"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

export type AuthFormState = {
  error?: string;
  // Sent back so the form keeps what the user typed after an error.
  values?: { name?: string; email?: string };
};

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function signUp(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = getText(formData, "name");
  const email = getText(formData, "email");
  const password = formData.get("password");
  const values = { name, email };

  if (!name || !email || typeof password !== "string" || !password) {
    return { error: "Please fill in every field.", values };
  }

  try {
    await auth.api.signUpEmail({
      body: { name, email, password },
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
  const email = getText(formData, "email");
  const password = formData.get("password");
  const values = { email };

  if (!email || typeof password !== "string" || !password) {
    return { error: "Please enter your email and password.", values };
  }

  try {
    await auth.api.signInEmail({
      body: { email, password },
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
