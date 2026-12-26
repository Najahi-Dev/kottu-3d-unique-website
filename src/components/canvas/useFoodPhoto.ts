"use client";

import { useEffect, useState } from "react";
import type { FoodImage } from "@/types";
import { acquirePhoto, peekPhoto, releasePhoto, type Photo } from "./photoCache";

/** undefined while loading, null when there is no usable photo. */
export function useFoodPhoto(image: FoodImage | null): Photo | null | undefined {
  const src = image?.src;
  const [loaded, setLoaded] = useState<{ src: string; photo: Photo | null }>();

  useEffect(() => {
    if (!src) return;
    let isCurrent = true;
    void acquirePhoto(src).then((photo) => {
      if (isCurrent) setLoaded({ src, photo });
    });
    return () => {
      isCurrent = false;
      releasePhoto(src);
    };
  }, [src]);

  if (!src) return null;
  return loaded?.src === src ? loaded.photo : peekPhoto(src);
}
