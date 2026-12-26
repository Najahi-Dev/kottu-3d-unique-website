"use client";

import { useEffect } from "react";
import { closeAudio, setAudioPaused, setRecordings, setSizzle, unlockAudio } from "@/lib/audio/engine";
import { playTakTak } from "@/lib/audio/sounds";
import { onItemAdded } from "@/store/useOrderStore";
import { useSoundStore } from "@/store/useSoundStore";
import { useUiStore } from "@/store/useUiStore";
import type { AudioFileId } from "@/types";

/** iPhone Safari accepts these events as permission to start sound. */
const unlockEvents = ["pointerup", "click", "keydown"] as const;

/** Connects the audio engine to the page. */
export function SoundManager({ recordings }: { recordings: readonly AudioFileId[] }) {
  useEffect(() => {
    setRecordings(recordings);
    useSoundStore.getState().restore();

    // Also wakes sound up again after a phone call or a locked screen.
    const unlock = () => {
      if (useSoundStore.getState().isOn) void unlockAudio();
    };
    const onVisibility = () => setAudioPaused(document.hidden);
    unlockEvents.forEach((name) => window.addEventListener(name, unlock));
    document.addEventListener("visibilitychange", onVisibility);
    const stopAdded = onItemAdded(playTakTak);
    const stopSections = useUiStore.subscribe(({ activeSection }) => setSizzle(activeSection === "chop"));

    return () => {
      unlockEvents.forEach((name) => window.removeEventListener(name, unlock));
      document.removeEventListener("visibilitychange", onVisibility);
      stopAdded();
      stopSections();
      closeAudio();
    };
  }, [recordings]);

  return null;
}
