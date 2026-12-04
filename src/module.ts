import { addImports, addPlugin, addPluginTemplate, addTypeTemplate, createResolver, defineNuxtModule } from '@nuxt/kit';
import type { ConsentDriverConfig, Tracker, TrackingDriverConfig } from '@trackwire/core';
import { defu } from 'defu';
import type {} from 'nuxt/app';
import { DriverManifest } from './DriverManifest';

export { DriverManifest } from './DriverManifest';
export type { DriverImport, SetupImport } from './DriverManifest';

export interface ModuleOptions {
  enabled: boolean
  debug: boolean
  currency?: string
  consent: ConsentDriverConfig
  drivers: Record<string, TrackingDriverConfig>
}

declare module '@nuxt/schema' {
  interface NuxtHooks {
    'tracking:drivers': (manifest: DriverManifest) => void | Promise<void>
  }

  interface NuxtConfig {
    tracking?: Partial<ModuleOptions>
  }

  interface NuxtOptions {
    tracking?: ModuleOptions
  }

  interface PublicRuntimeConfig {
    tracking: Partial<ModuleOptions>
  }
}

declare module 'nuxt/app' {
  interface NuxtApp {
    $tracker?: Tracker
  }
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@trackwire/nuxt',
    configKey: 'tracking',
    compatibility: {
      nuxt: '>=4.7.0',
    },
  },
  moduleDependencies: {
    '@nuxt/scripts': {},
  },
  defaults: nuxt => ({
    enabled: true,
    debug: nuxt.options.dev,
    consent: { driver: 'none' },
    drivers: {},
  }),
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url);

    nuxt.options.runtimeConfig.public.tracking = defu(nuxt.options.runtimeConfig.public.tracking, options) as ModuleOptions;

    addPlugin({ src: resolver.resolve('./runtime/plugin.client'), mode: 'client' });
    addImports({ name: 'useTracker', from: resolver.resolve('./runtime/composables/useTracker') });

    nuxt.hook('modules:done', async () => {
      const manifest = new DriverManifest();
      await nuxt.callHook('tracking:drivers', manifest);

      assertRegistered(nuxt.options.runtimeConfig.public.tracking, manifest);

      addPluginTemplate({
        filename: 'tracking/drivers.client.mjs',
        mode: 'client',
        getContents: () => manifest.renderPlugin(),
      });

      addTypeTemplate({
        filename: 'types/tracking-drivers.d.ts',
        getContents: () => ['@trackwire/nuxt', ...manifest.packages()].map(name => `import ${JSON.stringify(name)};`).concat('export {};', '').join('\n'),
      }, { nuxt: true, node: true });
    });
  },
});

function assertRegistered(options: Partial<ModuleOptions>, manifest: DriverManifest): void {
  const consent = options.consent?.driver ?? 'none';
  const missing = Object.values<{ driver: string }>(options.drivers ?? {})
    .filter(config => !manifest.has('tracking', config.driver))
    .map(config => `tracking driver "${config.driver}"`);

  if (consent !== 'none' && !manifest.has('consent', consent)) {
    missing.push(`consent driver "${consent}"`);
  }

  if (missing.length) {
    throw new Error(`[tracking] No module registers the configured ${missing.join(', ')}. Add the driver's Nuxt module to \`modules\`, e.g. '@trackwire/umami/nuxt'.`);
  }
}
