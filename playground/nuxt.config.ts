export default defineNuxtConfig({
  modules: ['../src/module'],

  compatibilityDate: '2026-12-01',

  tracking: {
    currency: 'USD',
    drivers: {
      console: { driver: 'console' },
    },
  },
});
