import type { ComponentProps } from "react";

export function Button({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={`press min-h-14 cursor-pointer touch-manipulation select-none rounded-md bg-ink px-7 font-display text-lg text-wall ${className}`}
      {...props}
    />
  );
}
