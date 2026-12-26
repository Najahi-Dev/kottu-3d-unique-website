export interface BeatPlan {
  startBpm: number;
  endBpm: number;
  seconds: number;
  countdownBeats: number;
}

function bpmAt(plan: BeatPlan, seconds: number): number {
  const progress = Math.min(1, Math.max(0, seconds / plan.seconds));
  return plan.startBpm + (plan.endBpm - plan.startBpm) * progress;
}

/** Beat times in seconds. The first scored beat is at 0 and the tempo rises evenly. */
export function createBeats(plan: BeatPlan): number[] {
  const beats: number[] = [];
  for (let time = 0; time <= plan.seconds; time += 60 / bpmAt(plan, time)) beats.push(time);
  return beats;
}

/** The count-in before the first scored beat, as negative times. */
export function createCountdown(plan: BeatPlan): number[] {
  const interval = 60 / plan.startBpm;
  return Array.from({ length: plan.countdownBeats }, (_, index) => (index - plan.countdownBeats) * interval);
}

/** How far the ring has closed, from 0 just after a beat to 1 on the next one. */
export function beatProgress(beats: readonly number[], time: number): number | null {
  const next = beats.findIndex((beat) => beat > time);
  const from = beats[next - 1];
  const to = beats[next];
  if (from === undefined || to === undefined) return null;
  return (time - from) / (to - from);
}
