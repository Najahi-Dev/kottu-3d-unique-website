"use client";

import { useState } from "react";
import { brand, chromeTone, copy, sectionOrder, sections, slipTone } from "@/config/site";
import { toneStyle } from "@/lib/toneStyle";
import { useUiStore } from "@/store/useUiStore";
import { OrderLink } from "./OrderLink";
import { SoundButton } from "./SoundButton";

export function NavBar() {
  const activeSection = useUiStore((state) => state.activeSection);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-wall text-ink" style={toneStyle(chromeTone)}>
      <nav
        aria-label={copy.navLabel}
        className="flex h-14 items-center gap-2 px-4 md:h-16 md:gap-3 lg:gap-6 lg:px-8"
        onKeyDown={(event) => {
          if (event.key === "Escape") setIsOpen(false);
        }}
      >
        <a href="#hero" className="mr-auto flex min-h-11 items-center whitespace-nowrap font-display text-xl">
          <span data-nav-brand className="leading-none">
            {brand.name}
          </span>
        </a>
        <SoundButton />
        <button
          type="button"
          className="press min-h-11 cursor-pointer rounded-md border-2 border-ink px-4 font-bold md:hidden"
          aria-expanded={isOpen}
          aria-controls="nav-signs"
          onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        >
          {copy.menuButton}
        </button>
        <ul
          id="nav-signs"
          className={`${isOpen ? "grid" : "hidden"} absolute inset-x-0 top-full grid-cols-2 gap-3 bg-wall p-4 md:static md:flex md:gap-1.5 md:p-0 lg:gap-3`}
        >
          {sectionOrder.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={activeSection === id ? "location" : undefined}
                className="shop-sign press"
                style={toneStyle(activeSection === id ? slipTone : sections[id].tone)}
                onClick={() => setIsOpen(false)}
              >
                {sections[id].navLabel}
              </a>
            </li>
          ))}
        </ul>
        <OrderLink />
      </nav>
    </header>
  );
}
