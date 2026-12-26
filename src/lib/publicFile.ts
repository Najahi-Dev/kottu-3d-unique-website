import "server-only";
import { statSync } from "node:fs";
import path from "node:path";

const publicFolder = path.join(process.cwd(), "public");

/** Size of a file in public/, or null when it does not exist. */
export function publicFileKilobytes(src: string): number | null {
  const stats = statSync(path.join(publicFolder, src), { throwIfNoEntry: false });
  return stats?.isFile() ? stats.size / 1024 : null;
}
