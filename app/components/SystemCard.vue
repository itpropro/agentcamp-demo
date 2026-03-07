<script setup lang="ts">
import type { DemoSystem } from '~~/types/demo'

const props = defineProps<{
  system: DemoSystem
}>()

const statusMap: Record<
  DemoSystem['status'],
  { color: 'info' | 'success' | 'warning'; label: string }
> = {
  buffering: { color: 'info', label: 'Buffered' },
  degraded: { color: 'warning', label: 'Needs attention' },
  healthy: { color: 'success', label: 'Healthy' },
}

const loadStyle = computed(() => ({ width: `${props.system.load}%` }))
</script>

<template>
  <UCard class="surface-panel h-full rounded-[1.5rem]">
    <div class="flex items-start justify-between gap-4">
      <div>
        <p class="section-kicker">{{ props.system.category }}</p>
        <h3 class="mt-3 text-xl font-semibold tracking-tight">
          {{ props.system.name }}
        </h3>
      </div>

      <UBadge :color="statusMap[props.system.status].color" variant="soft">
        {{ statusMap[props.system.status].label }}
      </UBadge>
    </div>

    <p class="mt-4 text-sm leading-6 text-muted">
      {{ props.system.summary }}
    </p>

    <dl class="mt-5 grid gap-3 text-sm sm:grid-cols-2">
      <div class="rounded-2xl border border-white/10 bg-white/35 p-3 dark:bg-white/4">
        <dt class="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted">
          Trust boundary
        </dt>
        <dd class="mt-2 font-medium text-default">
          {{ props.system.trustBoundary }}
        </dd>
      </div>

      <div class="rounded-2xl border border-white/10 bg-white/35 p-3 dark:bg-white/4">
        <dt class="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted">Access</dt>
        <dd class="mt-2 font-medium text-default">{{ props.system.accessMode }}</dd>
      </div>
    </dl>

    <div class="mt-5 rounded-2xl border border-white/10 bg-white/35 p-3 dark:bg-white/4">
      <div class="flex items-center justify-between gap-3 text-sm">
        <span class="font-mono uppercase tracking-[0.18em] text-muted">Integration</span>
        <UBadge color="neutral" variant="subtle">{{ props.system.integrationMode }}</UBadge>
      </div>
    </div>

    <div class="mt-5 space-y-3">
      <div class="flex items-center justify-between text-sm">
        <span class="font-mono uppercase tracking-[0.18em] text-muted">Load</span>
        <span class="font-medium text-default">{{ props.system.load }}%</span>
      </div>

      <div class="h-2 rounded-full bg-black/10 dark:bg-white/8">
        <div
          class="h-full rounded-full bg-gradient-to-r from-electric-400 to-copper-400"
          :style="loadStyle"
        />
      </div>

      <div class="flex items-center justify-between text-sm text-muted">
        <span>{{ props.system.latencyMs }} ms latency</span>
        <span>{{ props.system.queueDepth }} queued</span>
      </div>
    </div>

    <div class="mt-5 flex flex-wrap gap-2">
      <UBadge
        v-for="capability in props.system.capabilities"
        :key="capability"
        color="neutral"
        variant="subtle"
      >
        {{ capability }}
      </UBadge>
    </div>
  </UCard>
</template>
