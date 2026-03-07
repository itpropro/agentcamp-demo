<script setup lang="ts">
import type { DemoRunStep } from '~~/types/demo'
import { getDemoIntegrationLabel } from '~~/utils/demoIntegration'

const props = defineProps<{
  steps: DemoRunStep[]
}>()

const typeClasses: Record<DemoRunStep['stepType'], string> = {
  artifact: 'bg-emerald-500',
  documentation: 'bg-emerald-500',
  handoff: 'bg-copper-500',
  human: 'bg-amber-500',
  retrieval: 'bg-electric-500',
  synthesis: 'bg-sky-500',
  task: 'bg-violet-500',
}

const statusClasses: Record<DemoRunStep['status'], string> = {
  active: 'text-sky-700 dark:text-sky-300',
  complete: 'text-emerald-700 dark:text-emerald-300',
  guarded: 'text-copper-700 dark:text-copper-300',
  human: 'text-amber-700 dark:text-amber-300',
}
</script>

<template>
  <UCard class="surface-panel rounded-[1.75rem]">
    <div class="flex items-center justify-between gap-4">
      <div>
        <p class="section-kicker">Timeline</p>
        <h3 class="mt-3 font-heading text-2xl font-bold tracking-tight">Recent orchestration run</h3>
      </div>

      <UBadge color="neutral" variant="subtle"> {{ props.steps.length }} steps </UBadge>
    </div>

    <div class="mt-8 space-y-6">
      <div
        v-for="(step, index) in props.steps"
        :key="step.id"
        class="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)]"
      >
        <div class="flex items-center gap-3 sm:flex-col sm:items-center">
          <span
            class="size-3.5 shrink-0 rounded-full shadow-[0_0_8px_currentColor]"
            :class="typeClasses[step.stepType]"
          />
          <div
            v-if="index !== props.steps.length - 1"
            class="hidden h-full w-0.5 rounded-full bg-white/20 dark:bg-white/12 sm:block"
          />
        </div>

        <div class="rounded-[1.35rem] border border-white/10 bg-white/35 p-5 dark:bg-white/4">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p class="font-semibold text-default">
                {{ step.label }}
              </p>
              <p class="mt-2 text-sm leading-6 text-muted">
                {{ step.detail }}
              </p>
            </div>

            <div class="flex flex-wrap gap-2 sm:justify-end">
              <span class="signal-chip">{{ step.phase }}</span>
              <UBadge color="neutral" variant="subtle">
                {{ getDemoIntegrationLabel(step.integrationMode) }}
              </UBadge>
              <UBadge v-if="step.systemKeys.length > 0" color="neutral" variant="subtle">
                {{ step.systemKeys.join(' + ') }}
              </UBadge>
            </div>
          </div>

          <p
            class="mt-4 font-mono text-[0.72rem] uppercase tracking-[0.2em]"
            :class="statusClasses[step.status]"
          >
            {{ step.status }} - {{ step.ownerLabel }}
          </p>
          <p class="mt-2 text-xs leading-5 text-muted">Output: {{ step.outputLabel }}</p>
        </div>
      </div>
    </div>
  </UCard>
</template>
