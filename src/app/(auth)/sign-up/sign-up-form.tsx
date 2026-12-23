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
import { signUpSchema } from "@/lib/validation/auth";

import { signUp } from "../actions";

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUp, {});
  const { errors, onSubmit, onChange } = useFormValidation(signUpSchema);
  const fieldError = (name: string) =>
    (errors[name] ?? state.fieldErrors?.[name])?.[0];

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Create your account</CardTitle>
        <CardDescription>
          Turn your meetings into notes you can act on
        </CardDescription>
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
              label="Name"
              name="name"
              autoComplete="name"
              placeholder="Ama Mensah"
              defaultValue={state.values?.name}
              error={fieldError("name")}
            />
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
              autoComplete="new-password"
              description="At least 8 characters."
              error={fieldError("password")}
            />
            <Field>
              {state.error && <FieldError>{state.error}</FieldError>}
              <Button type="submit" disabled={pending}>
                {pending && <Loader2Icon className="animate-spin" />}
                Create account
              </Button>
              <FieldDescription className="text-center">
                Already have an account? <Link href="/sign-in">Sign in</Link>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
