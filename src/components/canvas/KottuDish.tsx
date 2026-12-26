"use client";

import type { Ref } from "react";
import type { Group } from "three";
import { menu } from "@/config/site";
import type { HitSource, MenuItemId } from "@/types";
import { FoodItem } from "./FoodItem";
import { KottuMound } from "./KottuMound";

interface KottuDishProps {
  id: MenuItemId;
  order: number;
  hitSource: HitSource;
  liftRef?: Ref<Group>;
}

export function KottuDish({ id, order, hitSource, liftRef }: KottuDishProps) {
  const { image, colors } = menu[id];
  return (
    <FoodItem
      image={image}
      width={3.1}
      order={order}
      shadowWidth={3.7}
      hitSource={hitSource}
      liftRef={liftRef}
      fallback={<KottuMound colors={colors} order={order} hitSource={hitSource} />}
    />
  );
}
