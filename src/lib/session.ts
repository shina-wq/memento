import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";

/**
 * Returns the signed-in user, or redirects to the sign-in page.
 * This is the real access check: call it in every page, server action and
 * route handler that needs a user. The proxy only does a quick cookie check.
 */
export const requireUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/sign-in");
  }
  return session.user;
});
