import process from 'node:process'

export default defineNuxtConfig({
  compatibilityDate: '2026-02-10',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt', '@pinia/colada-nuxt', '@nuxt/ui', '@nuxt/fonts'],
  css: ['~/assets/css/main.css'],
  colorMode: {
    classSuffix: '',
    preference: 'dark',
  },
  runtimeConfig: {
    openaiApiKey: process.env.NUXT_OPENAI_API_KEY ?? '',
    aiProviderMode: process.env.NUXT_AI_PROVIDER_MODE ?? 'simulated',
    aiModel: process.env.NUXT_AI_MODEL ?? 'gpt-5-mini',
    db: {
      url: process.env.NUXT_DB_URL ?? 'file:./data/app.db',
      encryptionKey: process.env.NUXT_DB_ENCRYPTION_KEY ?? '',
    },
    public: {
      appName: 'AgentCamp Demo Console',
      appStage: process.env.NUXT_PUBLIC_APP_STAGE ?? 'Rehearsal',
    },
  },
  fonts: {
    defaults: {
      weights: [400, 500, 600, 700, 800],
    },
    families: [
      { name: 'Montserrat', provider: 'google' },
      { name: 'Open Sans', provider: 'google' },
      { name: 'IBM Plex Mono', provider: 'google' },
    ],
  },
  typescript: {
    typeCheck: 'build',
  },
  vite: {
    resolve: {
      alias: {
        '/_nuxt/@vite-plugin-checker-runtime': '/@vite-plugin-checker-runtime',
      },
    },
  },
})
