import "server-only";
import { audioFiles } from "@/config/site";
import type { AudioFileId } from "@/types";
import { publicFileKilobytes } from "./publicFile";

function isAudioFileId(value: string): value is AudioFileId {
  return value in audioFiles;
}

/** Lists the recordings that exist, so the browser never requests a missing one. */
export function getAudioFiles(): AudioFileId[] {
  return Object.keys(audioFiles)
    .filter(isAudioFileId)
    .filter((id) => publicFileKilobytes(audioFiles[id]) !== null);
}
