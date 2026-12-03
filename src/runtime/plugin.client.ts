import { Tracker } from '@trackwire/core';
import { defineNuxtPlugin, useRuntimeConfig } from '#imports';
import { NuxtScriptLoader } from './NuxtScriptLoader';

export default defineNuxtPlugin({
  name: 'tracking',
  setup(nuxtApp) {
    const { enabled = true, ...config } = useRuntimeConfig().public.tracking;
    const tracker = new Tracker(config, new NuxtScriptLoader());

    nuxtApp.provide('tracker', tracker);

    if (!enabled) return;

    nuxtApp.hook('app:created', () => nuxtApp.runWithContext(() => tracker.boot()));
  },
});
