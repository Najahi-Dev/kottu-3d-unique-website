import { NoColorSpace, TextureLoader, type Texture } from "three";
import { findVisibleArea, type ImageArea } from "@/lib/findVisibleArea";

export interface Photo {
  texture: Texture<HTMLImageElement>;
  /** The photo without its transparent margins. */
  area: ImageArea;
}

interface CacheEntry {
  users: number;
  /** undefined while loading, null when loading failed. */
  photo: Photo | null | undefined;
  loading: Promise<Photo | null>;
}

const disposeDelay = 2000;
const cache = new Map<string, CacheEntry>();
const loader = new TextureLoader();

async function load(src: string): Promise<Photo | null> {
  try {
    const texture = await loader.loadAsync(src);
    // Premultiplied sRGB pixels go to the screen untouched. That keeps the photo
    // colours exact and leaves no light or dark rim on see-through edges.
    texture.premultiplyAlpha = true;
    texture.colorSpace = NoColorSpace;
    texture.anisotropy = 4;
    return { texture, area: findVisibleArea(texture.image) };
  } catch {
    return null;
  }
}

function createEntry(src: string): CacheEntry {
  const entry: CacheEntry = { users: 0, photo: undefined, loading: load(src) };
  void entry.loading.then((photo) => {
    entry.photo = photo;
  });
  cache.set(src, entry);
  return entry;
}

export function acquirePhoto(src: string): Promise<Photo | null> {
  const entry = cache.get(src) ?? createEntry(src);
  entry.users += 1;
  return entry.loading;
}

/** Waits a moment before disposing, so moving between sections does not reload. */
export function releasePhoto(src: string): void {
  const entry = cache.get(src);
  if (!entry) return;
  entry.users -= 1;
  setTimeout(() => {
    if (entry.users > 0 || cache.get(src) !== entry) return;
    cache.delete(src);
    void entry.loading.then((photo) => photo?.texture.dispose());
  }, disposeDelay);
}

export function peekPhoto(src: string): Photo | null | undefined {
  return cache.get(src)?.photo;
}
