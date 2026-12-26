import { invalidate } from "@react-three/fiber";
import { gsap } from "@/lib/gsap";

/** The canvas draws on demand, so its timelines ask for a frame on every step. */
export function canvasTimeline(vars: gsap.TimelineVars = {}): gsap.core.Timeline {
  return gsap.timeline({ ...vars, onUpdate: () => invalidate() });
}
