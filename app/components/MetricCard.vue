<script setup lang="ts">
import type { DemoMetric } from '~~/types/demo'

const props = defineProps<{
  metric: DemoMetric
}>()

const toneClasses: Record<DemoMetric['tone'], string> = {
  info: 'border-electric-400/25 bg-electric-500/10 text-electric-800 dark:text-electric-200',
  primary: 'border-copper-400/25 bg-copper-500/10 text-copper-900 dark:text-copper-100',
  success: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200',
  warning: 'border-amber-400/25 bg-amber-500/10 text-amber-900 dark:text-amber-100',
}
</script>

<template>
  <UCard class="surface-panel h-full rounded-[1.5rem]">
    <div class="flex items-start justify-between gap-4">
      <div>
        <p class="section-kicker">{{ props.metric.label }}</p>
        <p class="metric-value mt-4">{{ props.metric.value }}</p>
      </div>

      <span
        class="rounded-full border px-3 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.2em]"
        :class="toneClasses[props.metric.tone]"
      >
        {{ props.metric.trend }}
      </span>
    </div>

    <p class="mt-4 text-sm leading-6 text-muted">
      {{ props.metric.detail }}
    </p>
  </UCard>
</template>
