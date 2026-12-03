import type { Tracker } from '@trackwire/core';
import { useNuxtApp } from '#imports';

export function useTracker(): Tracker | undefined {
  return useNuxtApp().$tracker;
}
