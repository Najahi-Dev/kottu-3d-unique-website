import { sceneWord } from "./useSceneSpace";

interface GiantWordProps {
  word: string;
  /** Set both to make the word the section's heading. Without them it is decoration. */
  as?: "h1" | "h2";
  id?: string;
  className?: string;
}

/** Sits above the wall and behind the canvas. A new word lands with a squash. */
export function GiantWord({ word, as: Tag, id, className = "" }: GiantWordProps) {
  const Element = Tag ?? "p";
  return (
    <div
      aria-hidden={Tag ? undefined : true}
      data-shake
      className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex h-svh justify-center overflow-hidden pt-16 ${className}`}
    >
      <Element {...sceneWord} key={word} id={id} className="giant-word font-display" style={{ "--letters": word.length }}>
        {word}
      </Element>
    </div>
  );
}
