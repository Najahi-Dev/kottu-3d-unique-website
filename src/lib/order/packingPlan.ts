export interface PackingPlan {
  /** Start times of each step for every parcel, in seconds. */
  parcels: { paper: number; drop: number; fold: number; leap: number; inBag: number }[];
  closeBag: number;
  stamp: number;
  end: number;
}

const targetSeconds = 6;
const formSeconds = 0.35;
const stagger = 0.45;
/** Step times for one parcel without any pauses. */
const steps = { paper: 0, drop: 0.4, fold: 1, leap: 1.65, inBag: 2.15 };
const closeAfter = 0.2;
const stampAfter = 0.6;
const endAfter = 1.2;
const pauseCount = 4;

/** Lasts about six seconds for any number of parcels: fewer parcels get longer pauses. */
export function createPackingPlan(parcelCount: number): PackingPlan {
  const extra = Math.max(0, parcelCount - 1) * stagger;
  const pause = Math.max(0, (targetSeconds - formSeconds - steps.inBag - extra - endAfter) / pauseCount);
  const parcels = Array.from({ length: parcelCount }, (_, index) => {
    const start = formSeconds + index * stagger;
    return {
      paper: start + steps.paper,
      drop: start + steps.drop + pause,
      fold: start + steps.fold + pause * 2,
      leap: start + steps.leap + pause * 3,
      inBag: start + steps.inBag + pause * 3,
    };
  });
  const lastInBag = (parcels.at(-1)?.inBag ?? formSeconds) + pause;
  return { parcels, closeBag: lastInBag + closeAfter, stamp: lastInBag + stampAfter, end: lastInBag + endAfter };
}
