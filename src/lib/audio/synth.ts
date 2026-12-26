import type { SoundId } from "@/types";

/** Stand-ins for missing recordings, written straight into sample arrays. */

const hitSeconds = 0.22;
const paperSeconds = 0.26;
const sizzleSeconds = 3;
const sizzleOverlap = 0.25;
/** Uneven steps between partials are what make a tone sound like metal. */
const metalPartials = [
  { ratio: 1, volume: 0.5, decay: 26 },
  { ratio: 1.47, volume: 0.34, decay: 34 },
  { ratio: 2.09, volume: 0.26, decay: 42 },
  { ratio: 2.76, volume: 0.18, decay: 55 },
  { ratio: 3.91, volume: 0.12, decay: 75 },
];

function randomSample(): number {
  return Math.random() * 2 - 1;
}

function metalHit(sampleRate: number, pitch: number): Float32Array<ArrayBuffer> {
  const samples = new Float32Array(Math.ceil(sampleRate * hitSeconds));
  return samples.map((_, index) => {
    const time = index / sampleRate;
    const ring = metalPartials.reduce(
      (sum, { ratio, volume, decay }) => sum + Math.sin(2 * Math.PI * pitch * ratio * time) * volume * Math.exp(-decay * time),
      0,
    );
    const click = randomSample() * 0.7 * Math.exp(-420 * time);
    const plate = Math.sin(2 * Math.PI * 170 * time) * 0.45 * Math.exp(-38 * time);
    const fadeOut = Math.min(1, (hitSeconds - time) / 0.02);
    return (ring * 0.6 + click + plate) * 0.6 * fadeOut;
  });
}

/** Thin noise in a few uneven bursts, like a sheet being shaken open. */
function paperRustle(sampleRate: number): Float32Array<ArrayBuffer> {
  const samples = new Float32Array(Math.ceil(sampleRate * paperSeconds));
  let previous = 0;
  return samples.map((_, index) => {
    const progress = index / samples.length;
    const bursts = 0.35 + 0.65 * Math.abs(Math.sin(progress * 11) * Math.sin(progress * 29));
    const input = randomSample();
    const thin = input - previous;
    previous = input;
    return thin * bursts * Math.sin(Math.PI * progress) * 0.28;
  });
}

/** High-passed noise with random crackles. The end is blended into the start for a clean loop. */
function sizzle(sampleRate: number): Float32Array<ArrayBuffer> {
  const length = Math.ceil(sampleRate * sizzleSeconds);
  const overlap = Math.ceil(sampleRate * sizzleOverlap);
  const raw = new Float32Array(length + overlap);
  let previousInput = 0;
  let previousOutput = 0;
  let crackle = 0;
  raw.forEach((_, index) => {
    if (Math.random() < 28 / sampleRate) crackle = 0.4 + Math.random() * 0.6;
    crackle *= 0.9965;
    const input = randomSample() * (0.32 + crackle);
    previousOutput = 0.72 * (previousOutput + input - previousInput);
    previousInput = input;
    raw[index] = previousOutput * 0.5;
  });
  return raw.slice(0, length).map((sample, index) => {
    if (index >= overlap) return sample;
    const blend = index / overlap;
    return sample * Math.sqrt(blend) + (raw[length + index] ?? 0) * Math.sqrt(1 - blend);
  });
}

export function createStandIn(context: BaseAudioContext, id: SoundId): AudioBuffer {
  const { sampleRate } = context;
  const samples: Record<SoundId, () => Float32Array<ArrayBuffer>> = {
    "chop-left": () => metalHit(sampleRate, 1180),
    "chop-right": () => metalHit(sampleRate, 1420),
    sizzle: () => sizzle(sampleRate),
    paper: () => paperRustle(sampleRate),
  };
  const data = samples[id]();
  const buffer = context.createBuffer(1, data.length, sampleRate);
  buffer.copyToChannel(data, 0);
  return buffer;
}
