import { chopGame } from "@/config/site";
import { playHit, stopHits, unlockAudio, waitForAudioClock } from "@/lib/audio/engine";
import { playGuide } from "@/lib/audio/sounds";
import { gsap } from "@/lib/gsap";
import { finishChop, isChopping, resetChop, useChopStore } from "@/store/useChopStore";
import type { Side } from "@/types";
import { beatProgress, createBeats, createCountdown } from "./beats";
import { createGameClock, type GameClock } from "./gameClock";
import { applyTap, closeMissedBeats, createScore, rankForScore, type Rating, type ScoreState } from "./scoring";

interface Session {
  clock: GameClock;
  /** Game time of the first scored beat. */
  origin: number;
  score: ScoreState;
  /** How many guide beats have been handed to the audio clock. */
  scheduled: number;
  nextSide: Side;
}

const { plan, rules, ranks } = chopGame;
const beats = createBeats(plan);
const countdown = createCountdown(plan);
const guide = [...countdown, ...beats];

const leadIn = 0.4;
/** Sounds are queued this far ahead, so slow frames cannot shift the beat. */
const lookAhead = 0.3;
const lastBeat = beats.at(-1) ?? 0;
const endPause = 0.6;
/** Taps belong to the first beat from halfway through the last countdown beat. */
const firstTapTime = (countdown.at(-1) ?? 0) / 2;
const audioStartLimit = 700;

const hitVolume: Record<Rating, number> = { perfect: 1, good: 0.8, miss: 0.35 };

let session: Session | null = null;
/** Changes on every start and stop, so a late start cannot revive an old game. */
let ticket = 0;

function scheduleGuide(current: Session, time: number): void {
  while (current.scheduled < guide.length) {
    const beat = guide[current.scheduled];
    if (beat === undefined || beat > time + lookAhead) return;
    const at = current.clock.toAudioTime(current.origin + beat);
    // After a long freeze, skip late beats instead of playing them in a burst.
    if (at !== null && beat >= time - 0.03) playGuide(at, current.scheduled < countdown.length);
    current.scheduled += 1;
  }
}

function publishScore(score: ScoreState, lastRating: Rating): void {
  useChopStore.setState({ score: score.score, streak: score.streak, lastRating });
}

function tick(): void {
  if (!session) return;
  const time = session.clock.now() - session.origin;
  scheduleGuide(session, time);

  if (time < firstTapTime) {
    const beatsLeft = countdown.filter((beat) => beat > time).length + 1;
    const shown = Math.min(plan.countdownBeats, beatsLeft);
    if (useChopStore.getState().countdown !== shown) useChopStore.setState({ countdown: shown });
    return;
  }
  if (useChopStore.getState().phase === "countdown") useChopStore.setState({ phase: "playing" });

  const score = closeMissedBeats(session.score, beats, time, rules);
  if (score !== session.score) {
    session.score = score;
    publishScore(score, "miss");
  }
  if (time > lastBeat + endPause) finish(session);
}

function endSession(): void {
  ticket += 1;
  session = null;
  gsap.ticker.remove(tick);
}

function finish({ score }: Session): void {
  endSession();
  const rank = rankForScore(score.score, ranks);
  if (rank) finishChop({ rankId: rank.id, score: score.score, bestStreak: score.bestStreak });
}

/** Call from a tap or key press, so the audio clock is allowed to start. */
export async function startChop(): Promise<void> {
  endSession();
  const ownTicket = ticket;
  resetChop("countdown");
  useChopStore.setState({ countdown: plan.countdownBeats });
  void unlockAudio();
  // Without a moving audio clock the game runs on performance.now().
  const followsAudio = await waitForAudioClock(audioStartLimit);
  if (ownTicket !== ticket) return;

  const clock = createGameClock(followsAudio);
  session = {
    clock,
    origin: clock.now() + leadIn - (countdown[0] ?? 0),
    score: createScore(beats.length),
    scheduled: 0,
    nextSide: "left",
  };
  gsap.ticker.add(tick);
}

/** Drops a running game. A finished result stays on screen. */
export function stopChop(): void {
  endSession();
  if (!isChopping(useChopStore.getState().phase)) return;
  stopHits();
  resetChop("idle");
}

/** Without a side the blades take turns, left first. */
export function tapChop(eventTimeStamp: number, side?: Side): void {
  if (!session) return;
  const swing = side ?? session.nextSide;
  session.nextSide = swing === "left" ? "right" : "left";
  const time = session.clock.at(eventTimeStamp) - session.origin;

  let rating: Rating | null = null;
  if (time >= firstTapTime) {
    const open = closeMissedBeats(session.score, beats, time, rules);
    const tapped = applyTap(open, beats, time, rules);
    session.score = tapped.state;
    rating = tapped.rating;
    publishScore(tapped.state, rating);
  }
  playHit(swing === "left" ? "chop-left" : "chop-right", { volume: rating ? hitVolume[rating] : 0.6 });
  useChopStore.setState({ hit: { side: swing, rating } });
}

/** For the ring and the beat light: 0 just after a beat, 1 exactly on the next. */
export function readBeatProgress(): number | null {
  return session ? beatProgress(guide, session.clock.now() - session.origin) : null;
}
