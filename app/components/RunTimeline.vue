<script setup lang="ts">
import type { DemoRunStep } from '~~/types/demo'
import { getDemoIntegrationLabel } from '~~/utils/demoIntegration'

const props = defineProps<{
  steps: readonly DemoRunStep[]
  activeStepKey?: string
}>()

const typeClasses: Record<string, string> = {
  request: 'bg-copper-500',
  task: 'bg-violet-500',
  knowledge: 'bg-electric-500',
  mcp: 'bg-sky-500',
  draft: 'bg-amber-500',
  artifact: 'bg-emerald-500',
  handoff: 'bg-copper-500',
  documentation: 'bg-emerald-500',
  human: 'bg-amber-500',
  retrieval: 'bg-electric-500',
  synthesis: 'bg-sky-500',
}

const statusClasses: Record<DemoRunStep['status'], string> = {
  active: 'text-sky-700 dark:text-sky-300',
  complete: 'text-emerald-700 dark:text-emerald-300',
  guarded: 'text-copper-700 dark:text-copper-300',
  human: 'text-amber-700 dark:text-amber-300',
}

function orbClass(stepType: string): string {
  return typeClasses[stepType] ?? 'bg-slate-400'
}
</script>

<template>
  <UCard class="surface-panel rounded-[1.75rem]">
    <div class="flex items-center justify-between gap-4">
      <div>
        <p class="section-kicker">Timeline</p>
        <h3 class="mt-3 font-heading text-2xl font-bold tracking-tight">Orchestration run</h3>
      </div>

      <UBadge color="neutral" variant="subtle"> {{ props.steps.length }} steps </UBadge>
    </div>

    <div class="mt-8 space-y-6">
      <TransitionGroup name="run-step">
        <div
          v-for="(step, index) in props.steps"
          :key="step.id"
          class="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)]"
        >
          <div class="flex items-center gap-3 sm:flex-col sm:items-center">
            <span
              class="size-3.5 shrink-0 rounded-full shadow-[0_0_8px_currentColor]"
              :class="[
                orbClass(step.stepType),
                step.stepKey === activeStepKey && 'animate-pulse ring-2 ring-copper-400',
              ]"
            />
            <div
              v-if="index !== props.steps.length - 1"
              class="hidden h-full w-0.5 rounded-full bg-white/20 dark:bg-white/12 sm:block"
            />
          </div>

          <div
            class="rounded-[1.35rem] border border-white/10 bg-white/35 p-5 dark:bg-white/4"
            :class="step.stepKey === activeStepKey && 'ring-1 ring-copper-500/40'"
          >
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
      </TransitionGroup>

      <div
        v-if="props.steps.length === 0"
        class="flex h-32 items-center justify-center rounded-[1.35rem] border border-dashed border-white/10"
      >
        <p class="font-mono text-sm uppercase tracking-[0.2em] text-muted">
          No steps yet — start a run
        </p>
      </div>
    </div>
  </UCard>
</template>

<style scoped>
.run-step-enter-active {
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.run-step-leave-active {
  transition: all 0.3s ease-in;
}

.run-step-enter-from {
  opacity: 0;
  transform: translateY(16px);
}

.run-step-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.run-step-move {
  transition: transform 0.4s ease;
}
</style>
