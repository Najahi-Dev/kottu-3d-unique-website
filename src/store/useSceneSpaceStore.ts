import { create } from "zustand";
import type { SceneSpace } from "@/lib/sceneFit";
import type { SectionId } from "@/types";

/** The room each section leaves for its 3D scene. Sections measure it, scenes read it. */
export const useSceneSpaceStore = create<Partial<Record<SectionId, SceneSpace>>>()(() => ({}));
