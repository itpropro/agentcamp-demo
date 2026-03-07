<script setup lang="ts">
import { buildDemoScenarioPath } from '~~/utils/demoScenario'

const {
  artifacts,
  checkpoints,
  request,
  runSteps,
  runtime,
  runtimePayloadUrl,
  selectedScenarioKey,
} = useDemoConsole()

useSeoMeta({
  title: 'Runs',
})

const runHighlights = [
  {
    title: 'The run can pause safely',
    detail:
      'Waiting is treated as a valid state, which makes human approval a feature instead of a failure mode.',
  },
  {
    title: 'Runtime payloads stay inspectable',
    detail:
      'The same shell can jump from narrative view to a Nitro API payload without changing the story.',
  },
  {
    title: 'Writeback closes the loop',
    detail:
      'A run does not feel complete until Jira, telemetry, and the operator record all agree on the outcome.',
  },
]

const runtimeArtifactTitles = computed(() =>
  artifacts.value.map((artifact) => artifact.title).join(', '),
)

const systemsPageUrl = computed(() => buildDemoScenarioPath('/systems', selectedScenarioKey.value))
</script>

<template>
  <div class="space-y-6 pb-10">
    <div class="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(20rem,.8fr)]">
      <RunTimeline :steps="runSteps" />

      <div class="space-y-6">
        <UCard class="surface-panel rounded-[1.75rem]">
          <p class="section-kicker">Narration cues</p>

          <div class="mt-5 space-y-3">
            <div
              v-for="highlight in runHighlights"
              :key="highlight.title"
              class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4"
            >
              <p class="font-semibold text-default">
                {{ highlight.title }}
              </p>
              <p class="mt-2 text-sm leading-6 text-muted">
                {{ highlight.detail }}
              </p>
            </div>
          </div>
        </UCard>

        <UCard class="surface-panel rounded-[1.75rem]">
          <p class="section-kicker">Intervention model</p>

          <div class="mt-5 space-y-3">
            <div
              v-for="checkpoint in checkpoints"
              :key="checkpoint.id"
              class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4"
            >
              <p class="font-semibold text-default">
                {{ checkpoint.label }}
              </p>
              <p class="mt-2 text-sm leading-6 text-muted">
                {{ checkpoint.description }}
              </p>
            </div>
          </div>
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
    </div>
  </div>
</template>
