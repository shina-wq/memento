"use client";

import { Loader2Icon } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";

import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";
import { useFormValidation } from "@/hooks/use-form-validation";
import { signInSchema } from "@/lib/validation/auth";

import { signIn } from "../actions";

export function SignInForm() {
  const [state, formAction, pending] = useActionState(signIn, {});
  const { errors, onSubmit, onChange } = useFormValidation(signInSchema);
  const fieldError = (name: string) =>
    (errors[name] ?? state.fieldErrors?.[name])?.[0];

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Welcome back</CardTitle>
        <CardDescription>Sign in to see your meetings</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          action={formAction}
          onSubmit={onSubmit}
          onChange={onChange}
          noValidate
        >
          <FieldGroup>
            <TextField
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              defaultValue={state.values?.email}
              error={fieldError("email")}
            />
            <TextField
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              error={fieldError("password")}
            />
            <Field>
              {state.error && <FieldError>{state.error}</FieldError>}
              <Button type="submit" disabled={pending}>
                {pending && <Loader2Icon className="animate-spin" />}
                Sign in
              </Button>
              <FieldDescription className="text-center">
                No account yet? <Link href="/sign-up">Create one</Link>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
