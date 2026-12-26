import { audioFiles } from "@/config/site";
import type { AudioFileId, SoundId } from "@/types";
import { createStandIn } from "./synth";

/**
 * The only place that touches Web Audio. Every function is safe to call when
 * audio is missing, blocked or switched off: it then does nothing.
 */

interface Engine {
  context: AudioContext;
  master: GainNode;
  sizzleGain: GainNode;
  buffers: Map<SoundId, AudioBuffer>;
  voices: Set<AudioBufferSourceNode>;
  sizzle: AudioBufferSourceNode | null;
}

interface HitOptions {
  /** Playback speed. Lower is deeper and heavier. */
  rate?: number;
  volume?: number;
  /** Seconds from now. */
  delay?: number;
  /** Exact time on the audio clock. Used instead of delay. */
  at?: number;
}

const masterVolume = 0.8;
const sizzleVolume = 0.09;
const sizzleFade = 0.5;
const maxVoices = 14;
const pitchWobble = 0.04;
const volumeWobble = 0.15;

let engine: Engine | null = null;
let recordings: readonly AudioFileId[] = [];
let isOn = false;
let wantsSizzle = false;

function wobble(amount: number): number {
  return 1 + (Math.random() * 2 - 1) * amount;
}

async function loadRecording({ context, buffers }: Engine, id: AudioFileId): Promise<void> {
  try {
    const response = await fetch(audioFiles[id]);
    if (!response.ok) return;
    buffers.set(id, await context.decodeAudioData(await response.arrayBuffer()));
  } catch {
    // The stand-in made in code stays in use.
  }
}

function createEngine(): Engine | null {
  if (typeof AudioContext === "undefined") return null;
  try {
    const context = new AudioContext({ latencyHint: "interactive" });
    const limiter = new DynamicsCompressorNode(context, { threshold: -9, knee: 0, ratio: 20, attack: 0.002, release: 0.12 });
    const master = new GainNode(context, { gain: isOn ? masterVolume : 0 });
    const sizzleGain = new GainNode(context, { gain: 0 });
    sizzleGain.connect(master).connect(limiter).connect(context.destination);
    const ids: readonly SoundId[] = ["chop-left", "chop-right", "sizzle", "paper"];
    const created: Engine = {
      context,
      master,
      sizzleGain,
      buffers: new Map(ids.map((id) => [id, createStandIn(context, id)])),
      voices: new Set(),
      sizzle: null,
    };
    recordings.forEach((id) => void loadRecording(created, id));
    return created;
  } catch {
    return null;
  }
}

function fade(gain: AudioParam, value: number, seconds: number, now: number): void {
  gain.cancelScheduledValues(now);
  gain.setTargetAtTime(value, now, seconds / 4);
}

function updateSizzle(): void {
  if (!engine) return;
  const { context, buffers, sizzleGain } = engine;
  const shouldPlay = isOn && wantsSizzle;
  if (shouldPlay && !engine.sizzle) {
    const source = new AudioBufferSourceNode(context, { buffer: buffers.get("sizzle"), loop: true });
    source.connect(sizzleGain);
    source.onended = () => source.disconnect();
    source.start();
    engine.sizzle = source;
  }
  fade(sizzleGain.gain, shouldPlay ? sizzleVolume : 0, sizzleFade, context.currentTime);
  if (!shouldPlay && engine.sizzle) {
    engine.sizzle.stop(context.currentTime + sizzleFade * 2);
    engine.sizzle = null;
  }
}

/** Call only from a tap or key press: browsers refuse to start audio otherwise. */
export async function unlockAudio(): Promise<void> {
  engine ??= createEngine();
  if (!engine) return;
  updateSizzle();
  if (engine.context.state === "running") return;
  try {
    await engine.context.resume();
  } catch {
    // Still locked. The next tap tries again.
  }
}

export function setRecordings(ids: readonly AudioFileId[]): void {
  recordings = ids;
}

export function setSoundOn(value: boolean): void {
  isOn = value;
  if (!engine) return;
  fade(engine.master.gain, value ? masterVolume : 0, 0.08, engine.context.currentTime);
  if (!value) stopHits();
  updateSizzle();
}

export function setSizzle(value: boolean): void {
  wantsSizzle = value;
  updateSizzle();
}

/** Plays a hit with a slightly different pitch and volume every time. */
export function playHit(id: Exclude<SoundId, "sizzle">, { rate = 1, volume = 1, delay = 0, at }: HitOptions = {}): void {
  if (!engine || !isOn || document.hidden) return;
  const { context, buffers, voices, master } = engine;
  const source = new AudioBufferSourceNode(context, {
    buffer: buffers.get(id),
    playbackRate: rate * wobble(pitchWobble),
  });
  const gain = new GainNode(context, { gain: volume * wobble(volumeWobble) });
  source.connect(gain).connect(master);
  source.onended = () => {
    voices.delete(source);
    source.disconnect();
    gain.disconnect();
  };
  if (voices.size >= maxVoices) voices.values().next().value?.stop();
  voices.add(source);
  source.start(at ?? context.currentTime + delay);
}

/** Silences every hit, including those scheduled for later. */
export function stopHits(): void {
  engine?.voices.forEach((voice) => voice.stop());
}

export function setAudioPaused(isPaused: boolean): void {
  if (!engine || engine.context.state === "closed") return;
  const change = isPaused ? engine.context.suspend() : engine.context.resume();
  change.catch(() => undefined);
}

/**
 * Resolves to true once the audio clock really moves. A context can report
 * "running" for a while before the sound hardware has started.
 */
export function waitForAudioClock(limitMs: number): Promise<boolean> {
  const startedAt = performance.now();
  const first = getAudioTime();
  return new Promise((resolve) => {
    const check = () => {
      const time = getAudioTime();
      if (time !== null && time > (first ?? 0)) resolve(true);
      else if (performance.now() - startedAt > limitMs) resolve(false);
      else requestAnimationFrame(check);
    };
    check();
  });
}

/** The audio clock in seconds, or null when it is not running. */
export function getAudioTime(): number | null {
  return engine?.context.state === "running" ? engine.context.currentTime : null;
}

/** How long a sound takes to reach the ear. Only matters when sound is on. */
export function getAudioLatency(): number {
  if (!engine || !isOn) return 0;
  const { outputLatency, baseLatency } = engine.context;
  return Math.min(0.3, outputLatency || baseLatency || 0);
}

export function closeAudio(): void {
  if (!engine) return;
  stopHits();
  engine.sizzle?.stop();
  engine.context.close().catch(() => undefined);
  engine = null;
}
