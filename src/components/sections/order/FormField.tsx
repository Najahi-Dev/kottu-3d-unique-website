import type { ComponentProps } from "react";

interface FormFieldProps extends ComponentProps<"input"> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

/** A labelled input. The error sits right under it and is tied to it for screen readers. */
export function FormField({ id, label, hint, error, ...props }: FormFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  return (
    <div>
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      {hint && (
        <span id={hintId} className="ml-2 text-sm">
          {hint}
        </span>
      )}
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={[hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined}
        className="mt-1 block h-11 w-full rounded-md border-2 border-ink bg-transparent px-3 text-base aria-invalid:border-4"
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1 text-sm font-bold">
          {error}
        </p>
      )}
    </div>
  );
}
