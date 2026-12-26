interface LayerSoundCheck {
  previousCount: number;
  count: number;
  /** Pixels per second. Negative when scrolling up. */
  velocity: number;
  secondsSinceLast: number;
}

const maxVelocity = 4500;
const minGapSeconds = 0.14;

/** Only a layer that lands on a calm downward scroll makes a sound. */
export function shouldPlayLayer({ previousCount, count, velocity, secondsSinceLast }: LayerSoundCheck): boolean {
  return count > previousCount && velocity >= 0 && velocity < maxVelocity && secondsSinceLast >= minGapSeconds;
}
