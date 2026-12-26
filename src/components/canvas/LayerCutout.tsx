"use client";

import { useFoodImage } from "@/components/layout/FoodImagesProvider";
import type { BuildLayer } from "@/types";
import { FoodCutout } from "./FoodCutout";
import { FoodPart } from "./FoodPart";
import { useFoodPhoto } from "./useFoodPhoto";

/** The stand-in shapes are about two units wide, the photos exactly one. */
const shapeScale = 0.5;

/** One ingredient, one unit wide. */
export function LayerCutout({ layer, order }: { layer: BuildLayer; order: number }) {
  const photo = useFoodPhoto(useFoodImage(layer.image));
  if (photo) return <FoodCutout key={photo.texture.uuid} photo={photo} width={1} order={order} />;
  if (photo === undefined) return null;
  return (
    <group scale={shapeScale}>
      <FoodPart part={layer.part} order={order} />
    </group>
  );
}
