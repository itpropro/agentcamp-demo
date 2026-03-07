<script setup lang="ts">
import type { DemoRunStep } from '~~/types/demo'
import { buildDemoScenarioPath } from '~~/utils/demoScenario'

const {
  artifacts,
  request,
  runSteps: seededSteps,
  runtime,
  runtimePayloadUrl,
  selectedScenarioKey,
} = useDemoConsole()

const {
  steps: liveSteps,
  currentAgent,
  isRunning,
  finalOutput,
  error,
  activeStepKey: liveActiveStepKey,
  startRun,
  reset,
} = useAgentRun()

useSeoMeta({
  title: 'Runs',
})

const mode = ref<'seeded' | 'live'>('seeded')
const messageInput = ref('')

watch(
  () => request.value.message,
  (msg) => {
    if (!messageInput.value && msg) messageInput.value = msg
  },
  { immediate: true },
)

watch(selectedScenarioKey, () => {
  mode.value = 'seeded'
  reset()
  messageInput.value = request.value.message
})

const displaySteps = computed(() =>
  mode.value === 'live' ? liveSteps.value : seededSteps.value as readonly DemoRunStep[],
)

const activeStepKey = computed(() =>
  mode.value === 'live' ? liveActiveStepKey.value : undefined,
)

function handleRun(): void {
  mode.value = 'live'
  startRun(selectedScenarioKey.value, messageInput.value || undefined)
}

function handleReset(): void {
  mode.value = 'seeded'
  reset()
}

const runtimeArtifactTitles = computed(() =>
  artifacts.value.map((artifact) => artifact.title).join(', '),
)

const systemsPageUrl = computed(() => buildDemoScenarioPath('/systems', selectedScenarioKey.value))
</script>

<template>
  <div class="space-y-6 pb-10">
    <UCard class="surface-panel rounded-[1.75rem]">
      <p class="section-kicker">Run agent workflow</p>

      <div class="mt-4 space-y-4">
        <UTextarea
          v-model="messageInput"
          :rows="3"
          placeholder="Enter the request message for the agent workflow..."
          class="w-full"
          :disabled="isRunning"
        />

        <div class="flex flex-wrap items-center gap-3">
          <UButton
            :loading="isRunning"
            :disabled="isRunning || !messageInput.trim()"
            icon="i-lucide-play"
            @click="handleRun"
          >
            {{ isRunning ? 'Running...' : 'Run' }}
          </UButton>

          <UButton
            v-if="mode === 'live'"
            color="neutral"
            variant="outline"
            icon="i-lucide-rotate-ccw"
            :disabled="isRunning"
            @click="handleReset"
          >
            Reset to seeded
          </UButton>

          <div class="ml-auto flex items-center gap-2 text-sm text-muted">
            <span
              class="size-2 rounded-full"
              :class="isRunning ? 'animate-pulse bg-copper-500' : 'bg-emerald-500'"
            />
            <span v-if="isRunning">{{ currentAgent || 'Starting...' }}</span>
            <span v-else-if="mode === 'live' && finalOutput">Done</span>
            <span v-else>Seeded data</span>
          </div>
        </div>

        <p v-if="error" class="text-sm text-red-500">{{ error }}</p>
      </div>
    </UCard>

    <RunTimeline :steps="displaySteps" :active-step-key="activeStepKey" />

    <UCard v-if="finalOutput" class="surface-panel rounded-[1.75rem]">
      <p class="section-kicker">Final output</p>
      <p class="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted">{{ finalOutput }}</p>
    </UCard>

    <UCard class="surface-panel rounded-[1.75rem]">
      <p class="section-kicker">Runtime surface</p>
      <p class="mt-3 text-sm leading-6 text-muted">
        {{ request.extractedSummary }} The runtime snapshot includes
        {{ runtime.blueprints.length }}
        blueprints and artifacts for the selected scenario.
      </p>

      <div
        class="mt-4 rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4"
      >
        <p class="font-semibold text-default">Generated outputs</p>
        <p class="mt-2 text-sm leading-6 text-muted">{{ runtimeArtifactTitles }}</p>
      </div>

      <div class="mt-5 flex flex-wrap gap-3">
        <UButton
          :to="runtimePayloadUrl"
          target="_blank"
          trailing-icon="i-lucide-arrow-up-right"
        >
          Open runtime payload
        </UButton>
        <UButton color="neutral" :to="systemsPageUrl" variant="outline">
          Review adapters
        </UButton>
      </div>
    </UCard>
  </div>
</template>
