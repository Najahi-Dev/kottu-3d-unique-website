"use client";

import { copy } from "@/config/site";
import { useSoundStore } from "@/store/useSoundStore";

export function SoundButton() {
  const isOn = useSoundStore((state) => state.isOn);
  const toggle = useSoundStore((state) => state.toggle);

  return (
    <button
      type="button"
      aria-label={copy.soundButton}
      aria-pressed={isOn}
      title={copy.soundButton}
      className="press grid size-11 shrink-0 cursor-pointer place-items-center rounded-md border-2 border-ink aria-pressed:bg-ink aria-pressed:text-wall"
      onClick={toggle}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor" strokeLinejoin="round" />
        <path d={isOn ? "M16 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" : "M16 9.5l5 5M21 9.5l-5 5"} strokeLinecap="round" />
      </svg>
    </button>
  );
}
