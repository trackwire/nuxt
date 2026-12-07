# @trackwire/nuxt

## 0.2.2

### Patch Changes

- 505bcd5: Load the module's own types in the app, so `useNuxtApp().$tracker` is typed when only driver modules such as `@trackwire/umami/nuxt` are listed in `modules`. Before, Nuxt referenced only the listed modules and `$tracker` was `unknown` in the app.

## 0.2.1

### Patch Changes

- 212e381: Let modules register a setup function with `manifest.setup({ from, name, config? })` in the `tracking:drivers` hook. It runs after the drivers are registered and before the tracker boots, with the tracker and the given key of the `tracking` options, so modules can add gates, shared parameters or middleware without a plugin of their own.

## 0.2.0

### Minor Changes

- 044e0ef: Require `@trackwire/core` 0.2.0, whose catalog covers the standard events of every supported service.

## 0.1.2

### Patch Changes

- 1ee589f: Add the `debug` option, on by default in development, which turns on the tracker's debug log.

## 0.1.1

### Patch Changes

- 3ce8fa0: Release alongside `@trackwire/core` 0.1.1. The package itself is unchanged.
