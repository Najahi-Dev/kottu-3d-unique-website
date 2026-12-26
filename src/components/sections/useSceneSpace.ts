"use client";

import { useEffect, type RefObject } from "react";
import type { Block } from "@/lib/sceneFit";
import { useSceneSpaceStore } from "@/store/useSceneSpaceStore";
import type { SectionId } from "@/types";

/** Mark elements with these so the scene keeps clear of them. */
export const sceneWord = { "data-scene-word": "" };
export const sceneBlock = { "data-scene-block": "" };

/** Bungee capitals fill 0.22em to 0.92em of their line. Food may start on their last quarter. */
const wordLineInEm = 0.78;

/** Layout position inside the section. Ignores transforms, so animations do not disturb it. */
function placeInSection(element: HTMLElement, section: HTMLElement): Block {
  let left = 0;
  let top = 0;
  let current: Element | null = element;
  while (current instanceof HTMLElement && current !== section) {
    left += current.offsetLeft;
    top += current.offsetTop;
    current = current.offsetParent;
  }
  return { left, top, right: left + element.offsetWidth, bottom: top + element.offsetHeight };
}

/** Measures again when something changes size, or when the key says the content was swapped. */
export function useSceneSpace(id: SectionId, sectionRef: RefObject<HTMLElement | null>, key: string | undefined): void {
  useEffect(() => {
    const section = sectionRef.current;
    const word = section?.querySelector<HTMLElement>("[data-scene-word]");
    if (!section || !word || key === undefined) return;
    const blocks = [...section.querySelectorAll<HTMLElement>("[data-scene-block]")];
    const measure = () => {
      const { left, right, top } = placeInSection(word, section);
      useSceneSpaceStore.setState({
        [id]: {
          width: section.offsetWidth,
          height: word.parentElement?.offsetHeight ?? section.offsetHeight,
          wordCentre: (left + right) / 2,
          wordLine: top + parseFloat(getComputedStyle(word).fontSize) * wordLineInEm,
          blocks: blocks.map((block) => placeInSection(block, section)),
        },
      });
    };
    // Reports once at the start, too.
    const observer = new ResizeObserver(measure);
    [section, word, ...blocks].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [id, sectionRef, key]);
}
