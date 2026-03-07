<script setup lang="ts">
const runtimeConfig = useRuntimeConfig()

useHead({
  htmlAttrs: {
    lang: 'en',
  },
  link: [{ rel: 'icon', href: '/favicon.ico' }],
  meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
})

useSeoMeta({
  titleTemplate: (titleChunk) =>
    titleChunk === undefined || titleChunk.length === 0
      ? runtimeConfig.public.appName
      : `${titleChunk} · ${runtimeConfig.public.appName}`,
  description:
    'Stage-ready demo console for showing how AI agents interact with named systems, guardrails, and approval-driven processes.',
  ogSiteName: runtimeConfig.public.appName,
  ogType: 'website',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <UApp>
    <NuxtLoadingIndicator color="var(--ui-primary)" />
    <NuxtRouteAnnouncer />

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
