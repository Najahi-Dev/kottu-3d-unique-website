import { playHit } from "./engine";

const layerRates = [0.62, 0.8, 0.95, 0.7, 1.12];

export function playLanding(): void {
  playHit("chop-left", { rate: 0.48, volume: 1.2 });
}

export function playLayer(index: number): void {
  playHit(index % 2 === 0 ? "chop-left" : "chop-right", { rate: layerRates[index % layerRates.length] });
}

export function playTakTak(): void {
  playHit("chop-left", { volume: 0.8 });
  playHit("chop-right", { delay: 0.11 });
}

/** The quiet beat to follow in the game. */
export function playGuide(at: number, isCountdown: boolean): void {
  playHit("chop-right", { at, rate: isCountdown ? 1.3 : 1.7, volume: isCountdown ? 0.5 : 0.28 });
}

export function playPaper(): void {
  playHit("paper", { volume: 0.7 });
}

export function playDrop(): void {
  playHit("chop-left", { rate: 0.6, volume: 0.9 });
}

/** The biggest hit on the site. */
export function playStamp(): void {
  playHit("chop-left", { rate: 0.36, volume: 1.5 });
  playHit("chop-right", { rate: 0.5, volume: 0.9 });
}
