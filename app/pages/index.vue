<script setup lang="ts">
import type { DemoTone } from '~~/types/demo'
import { buildDemoScenarioPath } from '~~/utils/demoScenario'

const {
  artifacts,
  contacts,
  integrationNotes,
  knowledge,
  scenarioMetrics,
  provider,
  request,
  runtime,
  runtimePayloadUrl,
  scenario,
  selectedScenarioKey,
  systems,
  tasks,
} = useDemoConsole()

useSeoMeta({
  title: 'Overview',
})

const promiseCards = [
  {
    title: 'Grounded retrieval stays explicit',
    detail:
      'The UI names local knowledge retrieval instead of hand-waving over where the answer came from.',
  },
  {
    title: 'Ops routing stays inspectable',
    detail: 'Scenario tasks and artifacts stay tied to owners, teams, and durable outputs.',
  },
  {
    title: 'Provider seams stay honest',
    detail:
      'Simulated and live-ready steps are clearly labeled so the demo never overclaims live connectivity.',
  },
]

const activeContacts = computed(() => contacts.value.slice(0, 3))

const scenarioMoments = computed(() => [
  {
    id: 'request',
    label: request.value.requesterName || 'Current request',
    detail: request.value.extractedSummary || request.value.message,
    system: request.value.channel || scenario.value.requestLabel,
    tone: 'primary' as const,
  },
  ...integrationNotes.value.slice(0, 3).map((note, index) => ({
    id: `${note.mode}-${index}`,
    label: note.label,
    detail: note.detail,
    system: provider.value.label,
    tone:
      note.mode === 'simulated-rag'
        ? ('info' as const)
        : note.mode === 'simulated-mcp'
          ? ('warning' as const)
          : ('success' as const),
  })),
])

const toneClasses: Record<DemoTone, string> = {
  info: 'bg-electric-500',
  primary: 'bg-copper-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
}

const workflowMapUrl = computed(() =>
  buildDemoScenarioPath('/workflows', selectedScenarioKey.value),
)
</script>

<template>
  <div class="space-y-6 pb-10">
    <div class="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(22rem,.75fr)]">
      <UCard class="surface-panel rounded-[1.75rem]">
        <div class="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,.8fr)]">
          <div>
            <p class="section-kicker">{{ scenario.eyebrow }}</p>
            <h3
              class="mt-4 max-w-2xl font-heading text-3xl font-bold tracking-[-0.04em] text-balance text-default"
            >
              {{ scenario.headline }}
            </h3>
            <p class="mt-4 max-w-2xl text-base leading-7 text-muted">{{ scenario.description }}</p>

            <div
              class="surface-panel-accent mt-6 rounded-[1.35rem] p-4"
            >
              <p class="section-kicker">{{ scenario.requestLabel }}</p>
              <p class="mt-3 text-sm font-medium text-default">
                {{ request.requesterName }} - {{ request.requesterRole }}
              </p>
              <p class="mt-2 text-sm leading-6 text-muted">{{ request.message }}</p>
            </div>

            <div class="mt-6 flex flex-wrap gap-3">
              <UButton :to="workflowMapUrl" trailing-icon="i-lucide-arrow-right">
                Open workflow map
              </UButton>
              <UButton
                color="neutral"
                icon="i-lucide-braces"
                target="_blank"
                :to="runtimePayloadUrl"
                variant="outline"
              >
                Inspect runtime JSON
              </UButton>
            </div>
          </div>

          <div class="space-y-3">
            <div
              v-for="promise in promiseCards"
              :key="promise.title"
              class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4"
            >
              <p class="font-semibold text-default">
                {{ promise.title }}
              </p>
              <p class="mt-2 text-sm leading-6 text-muted">
                {{ promise.detail }}
              </p>
            </div>
          </div>
        </div>
      </UCard>

      <UCard class="surface-panel rounded-[1.75rem]">
        <div class="flex items-center justify-between gap-4">
          <div>
            <p class="section-kicker">Runtime cast</p>
            <h3 class="mt-3 text-2xl font-semibold tracking-tight text-default">
              Scenario specialists
            </h3>
          </div>

          <UBadge color="neutral" variant="subtle">{{ runtime.blueprints.length }} agents</UBadge>
        </div>

        <div class="mt-6 space-y-3">
          <div
            v-for="agent in runtime.blueprints"
            :key="agent.id"
            class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4"
          >
            <div class="flex items-center justify-between gap-3">
              <div>
                <p class="font-semibold text-default">
                  {{ agent.name }}
                </p>
                <p class="mt-1 text-sm text-muted">
                  {{ agent.role }}
                </p>
              </div>

              <UBadge :color="agent.status === 'live' ? 'success' : 'warning'" variant="soft">
                {{ agent.status }}
              </UBadge>
            </div>

            <p class="mt-3 text-sm leading-6 text-muted">
              {{ agent.summary }}
            </p>

            <div class="mt-4 flex flex-wrap gap-2">
              <UBadge color="neutral" variant="subtle">{{ agent.toolCount }} tools</UBadge>
              <UBadge color="neutral" variant="subtle">{{ agent.handoffCount }} handoffs</UBadge>
            </div>
          </div>
        </div>
      </UCard>
    </div>

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <MetricCard v-for="metric in scenarioMetrics" :key="metric.id" :metric="metric" />
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(19rem,.9fr)]">
      <UCard class="surface-panel rounded-[1.75rem]">
        <div class="flex items-center justify-between gap-4">
          <div>
            <p class="section-kicker">Flow moments</p>
            <h3 class="mt-3 text-2xl font-semibold tracking-tight text-default">
              What this scenario demonstrates
            </h3>
          </div>

          <UBadge color="neutral" variant="subtle">{{ provider.label }}</UBadge>
        </div>

        <div class="mt-6 grid gap-4 sm:grid-cols-2">
          <div
            v-for="moment in scenarioMoments"
            :key="moment.id"
            class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4"
          >
            <div class="flex items-center gap-3">
              <span class="status-orb !size-3 !shadow-none" :class="toneClasses[moment.tone]" />
              <p class="font-semibold text-default">
                {{ moment.label }}
              </p>
            </div>

            <p class="mt-3 text-sm leading-6 text-muted">
              {{ moment.detail }}
            </p>

            <p class="mt-4 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-muted">
              {{ moment.system }}
            </p>
          </div>
        </div>
      </UCard>

      <UCard class="surface-panel rounded-[1.75rem]">
        <div class="flex items-center justify-between gap-4">
          <div>
            <p class="section-kicker">Operational outputs</p>
            <h3 class="mt-3 text-2xl font-semibold tracking-tight text-default">
              Tasks and artifacts
            </h3>
          </div>

          <UBadge color="neutral" variant="subtle">
            {{ tasks.length + artifacts.length }} items
          </UBadge>
        </div>

        <div class="mt-6 space-y-3">
          <div
            v-for="artifact in artifacts.slice(0, 2)"
            :key="artifact.id"
            class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4"
          >
            <div class="flex items-center justify-between gap-3">
              <p class="font-semibold text-default">{{ artifact.title }}</p>
              <UBadge color="success" variant="soft">{{ artifact.status }}</UBadge>
            </div>

            <p class="mt-2 text-sm leading-6 text-muted">{{ artifact.summary }}</p>
          </div>

          <div
            v-for="task in tasks.slice(0, 2)"
            :key="task.id"
            class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4"
          >
            <div class="flex items-center justify-between gap-3">
              <p class="font-semibold text-default">{{ task.title }}</p>
              <UBadge :color="task.status === 'ready' ? 'success' : 'warning'" variant="soft">
                {{ task.status }}
              </UBadge>
            </div>

            <p class="mt-2 text-sm leading-6 text-muted">{{ task.description }}</p>
          </div>

          <div
            class="rounded-[1.35rem] border border-dashed border-white/10 bg-white/20 p-4 dark:bg-white/4"
          >
            <p class="font-semibold text-default">Active contacts</p>
            <p class="mt-2 text-sm leading-6 text-muted">
              {{ activeContacts.map((contact) => `${contact.name} (${contact.role})`).join(', ') }}
            </p>
            <p class="mt-3 text-xs uppercase tracking-[0.18em] text-muted">
              {{ systems.length }} systems - {{ knowledge.length }} grounded sources
            </p>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>
