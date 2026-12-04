import { describe, expect, it } from 'vitest';
import { DriverManifest } from '../src/DriverManifest';

describe('DriverManifest', () => {
  it('renders a plugin that registers every driver once', () => {
    const manifest = new DriverManifest()
      .trackingDriver('umami', { from: '@trackwire/umami', name: 'UmamiDriver' })
      .trackingDriver('umami', { from: '@trackwire/umami', name: 'UmamiDriver' })
      .consentDriver('consentos', { from: '@trackwire/consentos', name: 'ConsentOsDriver' });

    expect(manifest.has('tracking', 'umami')).toBe(true);
    expect(manifest.has('consent', 'umami')).toBe(false);
    expect(manifest.packages()).toEqual(['@trackwire/umami', '@trackwire/consentos']);
    expect(manifest.renderPlugin()).toBe([
      `import { defineNuxtPlugin } from '#app/nuxt';`,
      `import { UmamiDriver as Driver0 } from "@trackwire/umami";`,
      `import { ConsentOsDriver as Driver1 } from "@trackwire/consentos";`,
      '',
      'export default defineNuxtPlugin({',
      `  name: 'tracking:drivers',`,
      `  dependsOn: ['tracking'],`,
      '  setup(nuxtApp) {',
      '    const tracker = nuxtApp.$tracker;',
      '    tracker.extend(Driver0);',
      '    tracker.consent.extend(Driver1);',
      '  },',
      '});',
      '',
    ].join('\n'));
  });

  it('calls each setup once with its config after the drivers are registered', () => {
    const manifest = new DriverManifest()
      .trackingDriver('umami', { from: '@trackwire/umami', name: 'UmamiDriver' })
      .setup({ from: '@trackwire/capacitor', name: 'setupCapacitor', config: 'capacitor' })
      .setup({ from: '@trackwire/capacitor', name: 'setupCapacitor', config: 'capacitor' })
      .setup({ from: 'my-plugin', name: 'setupMyPlugin' });

    expect(manifest.packages()).toEqual(['@trackwire/umami', '@trackwire/capacitor', 'my-plugin']);
    expect(manifest.renderPlugin()).toBe([
      `import { defineNuxtPlugin } from '#app/nuxt';`,
      `import { UmamiDriver as Driver0 } from "@trackwire/umami";`,
      `import { setupCapacitor as Setup0 } from "@trackwire/capacitor";`,
      `import { setupMyPlugin as Setup1 } from "my-plugin";`,
      '',
      'export default defineNuxtPlugin({',
      `  name: 'tracking:drivers',`,
      `  dependsOn: ['tracking'],`,
      '  setup(nuxtApp) {',
      '    const tracker = nuxtApp.$tracker;',
      '    tracker.extend(Driver0);',
      '    Setup0(tracker, nuxtApp.$config.public.tracking["capacitor"]);',
      '    Setup1(tracker);',
      '  },',
      '});',
      '',
    ].join('\n'));
  });
});
