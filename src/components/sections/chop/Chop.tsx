"use client";

import { useEffect } from "react";
import { copy } from "@/config/site";
import { stopChop } from "@/lib/chop/chopSession";
import { isChopping, useChopStore } from "@/store/useChopStore";
import { useUiStore } from "@/store/useUiStore";
import { GiantWord } from "../GiantWord";
import { SectionShell } from "../SectionShell";
import { ChopAnnouncer } from "./ChopAnnouncer";
import { ChopIdle } from "./ChopIdle";
import { ChopPlay } from "./ChopPlay";
import { ChopResult } from "./ChopResult";
import { useChopFeel } from "./useChopFeel";
import { useChopKeys } from "./useChopKeys";

export function Chop() {
  const phase = useChopStore((state) => state.phase);
  useChopKeys();
  useChopFeel();

  useEffect(() => {
    useChopStore.getState().loadBestScore();
    const onVisibility = () => {
      if (document.hidden) stopChop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    const stopSections = useUiStore.subscribe(({ activeSection }) => {
      if (activeSection !== "chop") stopChop();
    });
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      stopSections();
      stopChop();
    };
  }, []);

  return (
    <SectionShell id="chop" layoutKey={isChopping(phase) ? "playing" : phase}>
      <h2 id="chop-title" className="sr-only">
        {copy.chop.title}
      </h2>
      <GiantWord word={copy.chop.word} />
      <div className="section-ui justify-end">
        {phase === "idle" && <ChopIdle />}
        {isChopping(phase) && <ChopPlay />}
        {phase === "result" && <ChopResult />}
      </div>
      <ChopAnnouncer />
    </SectionShell>
  );
}
