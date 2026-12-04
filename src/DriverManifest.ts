export interface DriverImport {
  from: string
  name: string
}

export interface SetupImport extends DriverImport {
  config?: string
}

type DriverKind = 'tracking' | 'consent';

interface ManifestEntry extends DriverImport {
  kind: DriverKind
  driver: string
}

export class DriverManifest {
  private readonly entries: ManifestEntry[] = [];
  private readonly setups: SetupImport[] = [];

  trackingDriver(driver: string, source: DriverImport): this {
    return this.add('tracking', driver, source);
  }

  consentDriver(driver: string, source: DriverImport): this {
    return this.add('consent', driver, source);
  }

  setup(source: SetupImport): this {
    if (!this.setups.some(setup => setup.from === source.from && setup.name === source.name)) this.setups.push(source);
    return this;
  }

  has(kind: DriverKind, driver: string): boolean {
    return this.entries.some(entry => entry.kind === kind && entry.driver === driver);
  }

  packages(): string[] {
    return [...new Set([...this.entries, ...this.setups].map(entry => entry.from))];
  }

  renderPlugin(): string {
    const imports = [
      ...this.entries.map((entry, index) => `import { ${entry.name} as Driver${index} } from ${JSON.stringify(entry.from)};`),
      ...this.setups.map((setup, index) => `import { ${setup.name} as Setup${index} } from ${JSON.stringify(setup.from)};`),
    ];
    const registrations = this.entries.map((entry, index) => {
      const target = entry.kind === 'tracking' ? 'tracker' : 'tracker.consent';
      return `    ${target}.extend(Driver${index});`;
    });
    const setups = this.setups.map((setup, index) => setup.config
      ? `    Setup${index}(tracker, nuxtApp.$config.public.tracking[${JSON.stringify(setup.config)}]);`
      : `    Setup${index}(tracker);`);

    return [
      `import { defineNuxtPlugin } from '#app/nuxt';`,
      ...imports,
      '',
      'export default defineNuxtPlugin({',
      `  name: 'tracking:drivers',`,
      `  dependsOn: ['tracking'],`,
      '  setup(nuxtApp) {',
      '    const tracker = nuxtApp.$tracker;',
      ...registrations,
      ...setups,
      '  },',
      '});',
      '',
    ].join('\n');
  }

  private add(kind: DriverKind, driver: string, source: DriverImport): this {
    if (!this.has(kind, driver)) this.entries.push({ kind, driver, ...source });
    return this;
  }
}
