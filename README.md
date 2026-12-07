<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/trackwire/.github/master/profile/assets/images/logo/dark/logo.svg">
    <img alt="Trackwire" src="https://raw.githubusercontent.com/trackwire/.github/master/profile/assets/images/logo/light/logo.svg" width="214" height="60">
  </picture>
</p>

# @trackwire/nuxt

[![CI](https://github.com/trackwire/nuxt/actions/workflows/ci.yml/badge.svg)](https://github.com/trackwire/nuxt/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@trackwire/nuxt?color=0d9488)](https://www.npmjs.com/package/@trackwire/nuxt)
[![TypeScript](https://img.shields.io/badge/types-included-0d9488?logo=typescript&logoColor=white)](https://www.npmjs.com/package/@trackwire/nuxt)
[![License](https://img.shields.io/badge/license-MIT-0d9488)](https://github.com/trackwire/nuxt/blob/master/LICENSE)

Nuxt module for [Trackwire](https://github.com/trackwire/core). It creates the tracker on the client, loads driver scripts through [`@nuxt/scripts`](https://scripts.nuxt.com) and boots the tracker when the app is created.

```bash
npm install @trackwire/core @trackwire/nuxt @trackwire/umami
```

```ts
export default defineNuxtConfig({
  modules: ['@trackwire/umami/nuxt'],

  tracking: {
    enabled: process.env.NODE_ENV === 'production',
    currency: 'EUR',
    consent: { driver: 'none' },
    drivers: {
      umami: { driver: 'umami', websiteId: process.env.UMAMI_WEBSITE_ID },
    },
  },
});
```

Driver modules (`@trackwire/*/nuxt`) install this module themselves. The build fails when `tracking.drivers` or `tracking.consent` names a driver that no installed module registers.

## Options

| Option | Default | Description |
|---|---|---|
| `enabled` | `true` | When `false`, the tracker is created but never booted: no scripts load and no events are sent |
| `debug` | `true` in development | Logs the booted drivers and every dispatched event to the browser console, see [Debugging](https://github.com/trackwire/core#debugging) |
| `currency` | — | Default currency of events |
| `consent` | `{ driver: 'none' }` | Consent driver config |
| `drivers` | `{}` | Tracking driver configs, keyed by names you choose |

The same options can be written under `runtimeConfig.public.tracking` instead; when both are given, `runtimeConfig` wins:

```ts
export default defineNuxtConfig({
  modules: ['@trackwire/umami/nuxt'],

  runtimeConfig: {
    public: {
      tracking: {
        drivers: {
          umami: { driver: 'umami', websiteId: process.env.UMAMI_WEBSITE_ID },
        },
      },
    },
  },
});
```

The module writes the merged options to `runtimeConfig.public.tracking`, so they can be overridden at runtime.

## Usage

```ts
const tracker = useTracker();

tracker?.dispatch('auth.login', { method: 'google' });
```

`useTracker()` and `nuxtApp.$tracker` are `undefined` on the server.

The tracker plugin is named `tracking`. Plugins that add gates, shared parameters or middleware should depend on it:

```ts
export default defineNuxtPlugin({
  dependsOn: ['tracking'],
  setup() {
    useTracker()?.shareParams(() => ({ app_version: '2.4.0' }));
  },
});
```

## Registering a driver

Driver modules register their driver through the `tracking:drivers` hook:

```ts
nuxt.hook('tracking:drivers', (manifest) => {
  manifest.trackingDriver('my-service', { from: 'my-service-tracking', name: 'MyServiceDriver' });
});
```

The class named by `name` is passed to `tracker.extend()`, so it needs a static `driver` name and a static `create(config)` method.

## Registering a setup

Modules that add gates, shared parameters or middleware without a plugin of their own register a setup function. It runs after the drivers are registered and before the tracker boots, with the tracker and, when `config` is given, that key of the `tracking` options:

```ts
nuxt.hook('tracking:drivers', (manifest) => {
  manifest.setup({ from: 'my-plugin', name: 'setupMyPlugin', config: 'myPlugin' });
});
```

```ts
export function setupMyPlugin(tracker: Tracker, config: MyPluginConfig = {}): void {
  tracker.shareParams(() => ({ app_version: config.version }));
}
```

## Development

```bash
npm install
npm run build
npm test
npm run lint
npm run typecheck
npm run playground
```

The playground registers a small console driver from `playground/drivers`, so it runs without any service account.

Releases are managed with [Changesets](https://github.com/changesets/changesets): add a changeset with `npm run changeset`, and the release workflow publishes merged versions to npm.

## License

[MIT](https://github.com/trackwire/nuxt/blob/master/LICENSE)
