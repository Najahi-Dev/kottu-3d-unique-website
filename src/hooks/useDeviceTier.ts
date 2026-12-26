"use client";

import { useSyncExternalStore } from "react";
import type { DeviceTier } from "@/types";

const weakCoreCount = 4;
const weakMemoryGb = 4;

function hasDeviceMemory(value: Navigator): value is Navigator & { deviceMemory: number } {
  return "deviceMemory" in value && typeof value.deviceMemory === "number";
}

function readTier(): DeviceTier {
  const fewCores = navigator.hardwareConcurrency <= weakCoreCount;
  const lowMemory = hasDeviceMemory(navigator) && navigator.deviceMemory <= weakMemoryGb;
  return fewCores || lowMemory ? "low" : "high";
}

// Hardware does not change while the page is open.
const subscribe = () => () => undefined;

export function useDeviceTier(): DeviceTier {
  return useSyncExternalStore(subscribe, readTier, () => "low");
}
