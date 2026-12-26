import type { ComponentProps } from "react";

/** For the second choice next to a main Button. */
export function QuietButton({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={`press min-h-11 cursor-pointer touch-manipulation select-none rounded-md border-2 border-ink px-4 font-bold ${className}`}
      {...props}
    />
  );
}
