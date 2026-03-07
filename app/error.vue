<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

const showDetails = import.meta.dev
</script>

<template>
  <UApp>
    <UError :error="error" :show-details="showDetails" />
  </UApp>
</template>
