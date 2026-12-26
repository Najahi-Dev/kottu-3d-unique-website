"use client";

import Image from "next/image";
import { useState } from "react";
import { useFoodImage } from "@/components/layout/FoodImagesProvider";
import type { MenuItem } from "@/types";

const size = 40;

/** Decorative: the item's name is always printed next to it. */
export function FoodThumbnail({ item }: { item: MenuItem }) {
  const image = useFoodImage(item.image);
  const [isBroken, setIsBroken] = useState(false);
  if (image && !isBroken) {
    return (
      <Image
        src={image.src}
        alt=""
        width={size}
        height={size}
        className="size-10 object-contain"
        onError={() => setIsBroken(true)}
      />
    );
  }

  const stripes = item.colors.map((color, index) => `${color} ${index * 20}% ${(index + 1) * 20}%`).join(", ");
  return (
    <span
      aria-hidden
      className="size-10 shrink-0 rounded-full border-2 border-ink"
      style={{ background: `conic-gradient(${stripes})` }}
    />
  );
}
