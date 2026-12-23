import { useState, type FormEvent } from "react";
import { z } from "zod";

import type { FieldErrors } from "@/lib/validation/auth";

/**
 * Validates a form in the browser with a Zod schema before its action runs.
 * After the first submit attempt, errors update as the user types.
 */
export function useFormValidation(schema: z.ZodType) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [attempted, setAttempted] = useState(false);

  function validate(form: HTMLFormElement) {
    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    const fieldErrors = result.success
      ? {}
      : z.flattenError(result.error).fieldErrors;
    setErrors(fieldErrors);
    return fieldErrors;
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    setAttempted(true);
    const form = event.currentTarget;
    const firstInvalid = Object.keys(validate(form))[0];
    if (firstInvalid) {
      // Stop the server action and take the user to the first problem.
      event.preventDefault();
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
    }
  }

  function onChange(event: FormEvent<HTMLFormElement>) {
    if (attempted) validate(event.currentTarget);
  }

  return { errors, onSubmit, onChange };
}
