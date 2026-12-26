import { getAudioLatency, getAudioTime } from "@/lib/audio/engine";

/** Real clocks drift apart by far less than 2 ms a second. */
const maxDriftPerSecond = 0.002;
/** A bigger gap means the audio clock stood still, for example during a phone call. */
const stallSeconds = 0.1;

export interface GameClock {
  /** Seconds, shifted so that a beat is due exactly when it is heard. */
  now: () => number;
  /** Converts the time stamp of an input event. */
  at: (eventTimeStamp: number) => number;
  /** Converts a game time to the audio clock, or null when there is none. */
  toAudioTime: (gameTime: number) => number | null;
}

/** Audio time minus page time, or null when audio is not running. */
function readOffset(): number | null {
  const audioTime = getAudioTime();
  return audioTime === null ? null : audioTime - performance.now() / 1000;
}

/**
 * Follows the AudioContext clock, or performance.now() when there is no audio.
 * The audio clock moves in small steps, so performance.now() fills the gaps.
 * If the audio clock stalls during a game, the game keeps its own steady time.
 */
export function createGameClock(followsAudio: boolean): GameClock {
  const latency = followsAudio ? getAudioLatency() : 0;
  let offset = (followsAudio ? readOffset() : null) ?? 0;
  let updatedAt = performance.now() / 1000;

  const update = () => {
    const now = performance.now() / 1000;
    const sample = followsAudio ? readOffset() : null;
    if (sample !== null && Math.abs(sample - offset) < stallSeconds) {
      offset = Math.max(sample, offset - (now - updatedAt) * maxDriftPerSecond);
    }
    updatedAt = now;
  };

  return {
    now: () => {
      update();
      return performance.now() / 1000 + offset - latency;
    },
    at: (eventTimeStamp) => {
      const now = performance.now();
      // A few old browsers use a different origin for event times.
      const isUsable = eventTimeStamp <= now && now - eventTimeStamp < 1000;
      return (isUsable ? eventTimeStamp : now) / 1000 + offset - latency;
    },
    toAudioTime: (gameTime) => {
      const sample = readOffset();
      if (sample === null) return null;
      const shift = Math.abs(sample - offset) < stallSeconds ? 0 : sample - offset;
      return gameTime + latency + shift;
    },
  };
}
