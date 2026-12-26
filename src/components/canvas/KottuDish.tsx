"use client";

import type { Ref } from "react";
import type { Group } from "three";
import { menu } from "@/config/site";
import type { SceneBox } from "@/lib/sceneFit";
import type { HitSource, MenuItemId } from "@/types";
import { FoodItem } from "./FoodItem";
import { HotPlate } from "./HotPlate";
import { KottuMound } from "./KottuMound";

const dishWidth = 4;
/** The dish with its shadow. */
export const dishBox: SceneBox = { width: 4.4, top: 2.3, bottom: -0.75 };

interface KottuDishProps {
  id: MenuItemId;
  order: number;
  hitSource: HitSource;
  liftRef?: Ref<Group>;
}

/** The photos already show a plate, so only the stand-in mound gets the hot plate. */
export function KottuDish({ id, order, hitSource, liftRef }: KottuDishProps) {
  const { image, colors } = menu[id];
  return (
    <FoodItem
      image={image}
      width={dishWidth}
      order={order}
      shadowWidth={dishWidth * 1.15}
      hitSource={hitSource}
      liftRef={liftRef}
      fallback={
        <>
          <HotPlate />
          <KottuMound colors={colors} order={order} hitSource={hitSource} />
        </>
      }
    />
  );
}
