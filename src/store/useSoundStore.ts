import { create } from "zustand";
import { storageKeys } from "@/config/site";
import { setSoundOn, unlockAudio } from "@/lib/audio/engine";
import { readStored, writeStored } from "@/lib/deviceStorage";

interface SoundState {
  isOn: boolean;
  /** Call from a tap or key press. */
  toggle: () => void;
  restore: () => void;
}

const storedOn = "on";

export const useSoundStore = create<SoundState>()((set, get) => ({
  isOn: false,
  toggle: () => {
    const isOn = !get().isOn;
    set({ isOn });
    setSoundOn(isOn);
    if (isOn) void unlockAudio();
    writeStored(storageKeys.sound, isOn ? storedOn : "off");
  },
  restore: () => {
    const isOn = readStored(storageKeys.sound) === storedOn;
    set({ isOn });
    setSoundOn(isOn);
  },
}));
