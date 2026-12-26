import type { Direction } from "@/types";

interface ArrowButtonProps {
  direction: Direction;
  label: string;
  onPress: (direction: Direction) => void;
}

export function ArrowButton({ direction, label, onPress }: ArrowButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className="press grid size-12 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-md border-2 border-ink"
      onClick={() => onPress(direction)}
    >
      <svg aria-hidden viewBox="0 0 24 24" className={`size-6 ${direction === -1 ? "rotate-180" : ""}`}>
        <path d="M5 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
    </button>
  );
}
