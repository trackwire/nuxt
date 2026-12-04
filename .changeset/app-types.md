---
'@trackwire/nuxt': patch
---

Load the module's own types in the app, so `useNuxtApp().$tracker` is typed when only driver modules such as `@trackwire/umami/nuxt` are listed in `modules`. Before, Nuxt referenced only the listed modules and `$tracker` was `unknown` in the app.
