import { Mesh, Object3D, type Group } from "three";
import { playDrop, playPaper, playStamp } from "@/lib/audio/sounds";
import { createPackingPlan } from "@/lib/order/packingPlan";
import { canvasTimeline } from "./canvasTimeline";
import { parcelParts } from "./LunchParcel";
import { bagBaseY, bagHeight, bagOrder, placeSlot } from "./packingLayout";

export const foldClosed = 3;
export const stampTurn = 0.18;

interface PackingActors {
  slots: readonly Group[];
  bag: Group;
  fold: Group;
  stamp: Group;
  /** Called when a parcel is in the bag. */
  onPacked: (index: number) => void;
  onDone: () => void;
}

function part(slot: Group, name: string): Object3D {
  return slot.getObjectByName(name) ?? new Object3D();
}

/** Moves a whole object to one level, keeping the order of its own parts. */
export function paintAt(object: Object3D, order: number): void {
  let step = 0;
  object.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    child.renderOrder = order + step;
    step += 0.1;
  });
}

/** Paper, food, folds, bag, stamp. The whole show is this one timeline. */
export function createPackingTimeline({ slots, bag, fold, stamp, onPacked, onDone }: PackingActors) {
  const plan = createPackingPlan(slots.length);
  const timeline = canvasTimeline({ onComplete: onDone });

  slots.forEach((slot, index) => {
    const times = plan.parcels[index];
    if (!times) return;
    const place = placeSlot(index, slots.length);
    const sheet = part(slot, parcelParts.sheet);
    const food = part(slot, parcelParts.food);
    const parcel = part(slot, parcelParts.parcel);
    const flap = (name: string) => part(slot, name).rotation;
    // The parcel moves inside its slot, so bag positions are converted to slot units.
    const toSlot = (x: number, y: number) => ({ x: (x - place.x) / place.scale, y: (y - place.y) / place.scale });
    const spread = (index % 2 === 0 ? -1 : 1) * 0.16 * Math.min(1, slots.length - 1);
    const mouth = toSlot(spread, bagBaseY + bagHeight + 0.75);
    const inside = toSlot(spread, bagBaseY + 0.35);

    timeline
      .set(food, { visible: false }, 0)
      .set(slot, { visible: true }, times.paper)
      .fromTo(slot.position, { y: place.y + 3.5 }, { y: place.y, duration: 0.24, ease: "power2.in" }, times.paper)
      .call(playPaper, [], times.paper + 0.12)
      .set(food, { visible: true }, times.drop)
      .fromTo(food.position, { y: 5 / place.scale }, { y: 0, duration: 0.24, ease: "power2.in" }, times.drop)
      .call(playDrop, [], times.drop + 0.24)
      .fromTo(food.scale, { x: 1, y: 1 }, { x: 1.22, y: 0.62, duration: 0.06 }, times.drop + 0.24)
      .to(food.scale, { x: 1, y: 1, duration: 0.26, ease: "back.out(3)" }, times.drop + 0.3)
      .call(playPaper, [], times.fold)
      // The paper squeezes the food together, so nothing sticks out.
      .to(food.scale, { x: 0.62, y: 0.7, duration: 0.2, ease: "power2.in" }, times.fold)
      .to(flap(parcelParts.left), { y: foldClosed, duration: 0.2, ease: "power2.in" }, times.fold)
      .to(flap(parcelParts.right), { y: -foldClosed, duration: 0.2, ease: "power2.in" }, times.fold + 0.08)
      .to(flap(parcelParts.bottom), { x: -foldClosed, duration: 0.16, ease: "power2.in" }, times.fold + 0.28)
      .to(flap(parcelParts.top), { x: foldClosed, duration: 0.16, ease: "power2.in" }, times.fold + 0.34)
      .set([sheet, food], { visible: false }, times.fold + 0.5)
      .set(parcel, { visible: true }, times.fold + 0.5)
      .fromTo(parcel.scale, { x: 1.2, y: 0.6 }, { x: 1, y: 1, duration: 0.15, ease: "back.out(3)" }, times.fold + 0.5)
      .set(part(slot, parcelParts.shadow), { visible: false }, times.leap)
      .to(parcel.position, { x: mouth.x, y: mouth.y, duration: 0.3, ease: "power2.out" }, times.leap)
      .call(paintAt, [parcel, bagOrder.inside], times.leap + 0.3)
      .to(parcel.position, { y: inside.y, duration: 0.2, ease: "power2.in" }, times.leap + 0.3)
      .call(() => {
        playDrop();
        onPacked(index);
      }, [], times.inBag)
      .set(parcel, { visible: false }, times.inBag)
      .fromTo(bag.scale, { x: 1, y: 1 }, { x: 1.05, y: 0.93, duration: 0.05 }, times.inBag)
      .to(bag.scale, { x: 1, y: 1, duration: 0.2, ease: "back.out(3)" }, times.inBag + 0.05);
  });

  return timeline
    .call(playPaper, [], plan.closeBag)
    .call(paintAt, [fold, bagOrder.closedFold], plan.closeBag)
    .to(fold.rotation, { x: foldClosed, duration: 0.24, ease: "power2.in" }, plan.closeBag)
    .set(stamp, { visible: true }, plan.stamp)
    .fromTo(stamp.scale, { x: 2.4, y: 2.4 }, { x: 1, y: 1, duration: 0.14, ease: "power3.in" }, plan.stamp)
    .fromTo(stamp.rotation, { z: -0.3 }, { z: stampTurn, duration: 0.14 }, plan.stamp)
    .call(playStamp, [], plan.stamp + 0.14)
    .to(bag.scale, { x: 1.1, y: 0.84, duration: 0.05 }, plan.stamp + 0.14)
    .to(bag.scale, { x: 1, y: 1, duration: 0.26, ease: "back.out(3)" }, plan.stamp + 0.19)
    .set({}, {}, plan.end);
}
