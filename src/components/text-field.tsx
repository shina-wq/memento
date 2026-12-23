import type { ComponentProps } from "react";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type TextFieldProps = ComponentProps<typeof Input> & {
  label: string;
  name: string;
  error?: string;
  description?: string;
};

/** A labelled input that shows an inline error, or a description otherwise. */
export function TextField({
  label,
  name,
  error,
  description,
  ...inputProps
}: TextFieldProps) {
  const errorId = `${name}-error`;
  const descriptionId = `${name}-description`;

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          error ? errorId : description ? descriptionId : undefined
        }
        {...inputProps}
      />
      {error ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : (
        description && (
          <FieldDescription id={descriptionId}>{description}</FieldDescription>
        )
      )}
    </Field>
  );
}
