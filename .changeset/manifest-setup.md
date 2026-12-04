---
'@trackwire/nuxt': patch
---

Let modules register a setup function with `manifest.setup({ from, name, config? })` in the `tracking:drivers` hook. It runs after the drivers are registered and before the tracker boots, with the tracker and the given key of the `tracking` options, so modules can add gates, shared parameters or middleware without a plugin of their own.
