import { createResolver, defineNuxtModule } from '@nuxt/kit';
import type {} from '../../src/module';

export default defineNuxtModule({
  meta: {
    name: 'console-tracking',
  },
  setup(_, nuxt) {
    const { resolve } = createResolver(import.meta.url);

    nuxt.hook('tracking:drivers', (manifest) => {
      manifest.trackingDriver('console', { from: resolve('../drivers/ConsoleDriver'), name: 'ConsoleDriver' });
    });
  },
});
