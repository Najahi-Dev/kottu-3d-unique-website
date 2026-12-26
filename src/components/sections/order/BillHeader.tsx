import type { Ref } from "react";
import { brand, chopGame, copy, sections } from "@/config/site";
import type { RankId } from "@/types";

interface BillHeaderProps {
  rankId: RankId | null;
  headingRef?: Ref<HTMLHeadingElement>;
}

export function BillHeader({ rankId, headingRef }: BillHeaderProps) {
  const rank = chopGame.ranks.find(({ id }) => id === rankId);
  return (
    <h3
      ref={headingRef}
      tabIndex={-1}
      className="flex items-center justify-between border-b-4 border-double border-ink pb-1 md:pb-3"
    >
      <span className="font-display text-lg leading-tight md:text-2xl">{brand.name}</span>
      {rank && (
        <span className="rank-stamp" style={{ "--stamp": sections.hero.tone.wall }}>
          <span className="sr-only">{copy.order.stampLabel}: </span>
          {rank.name}
        </span>
      )}
      <span className="font-bold">{copy.order.billTitle}</span>
    </h3>
  );
}
