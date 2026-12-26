"use client";

import { AddToOrderButton } from "@/components/ui/AddToOrderButton";
import { ArrowButton } from "@/components/ui/ArrowButton";
import { Price } from "@/components/ui/Price";
import { copy, foodImages, menu } from "@/config/site";
import { useSwipe } from "@/hooks/useSwipe";
import { useUiStore } from "@/store/useUiStore";
import { GiantWord } from "./GiantWord";
import { SectionShell } from "./SectionShell";
import { useArrowKeys } from "./useArrowKeys";
import { sceneBlock } from "./useSceneSpace";

export function Hero() {
  const item = menu[useUiStore((state) => state.kottu)];
  const changeKottu = useUiStore((state) => state.changeKottu);
  const swipe = useSwipe(changeKottu);
  useArrowKeys("hero", changeKottu);

  return (
    <SectionShell id="hero" layoutKey={item.id}>
      <GiantWord as="h1" id="hero-title" word={item.word} />
      <div className="section-ui cursor-grab touch-pan-y select-none justify-end active:cursor-grabbing" {...swipe}>
        <div role="img" aria-label={foodImages[item.image].alt} className="pointer-events-none absolute inset-0 -z-10" />
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <p {...sceneBlock} className="text-lg font-bold leading-snug md:text-xl">{item.line}</p>
          <div {...sceneBlock} className="flex flex-col gap-3 md:w-80">
            <div role="group" aria-label={copy.hero.pickerLabel} className="flex items-center justify-between gap-2">
              <ArrowButton direction={-1} label={copy.hero.previous} onPress={changeKottu} />
              <p aria-live="polite" className="text-center leading-tight">
                {item.name}
                <Price amount={item.price} className="block text-xl font-bold" />
              </p>
              <ArrowButton direction={1} label={copy.hero.next} onPress={changeKottu} />
            </div>
            <AddToOrderButton itemId={item.id} className="w-full" />
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
