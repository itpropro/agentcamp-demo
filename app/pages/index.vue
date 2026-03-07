<script setup lang="ts">
import { buildDemoScenarioPath } from '~~/utils/demoScenario'

const {
  artifacts,
  contacts,
  knowledge,
  scenarioMetrics,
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

const activeContacts = computed(() => contacts.value.slice(0, 3))

const workflowMapUrl = computed(() =>
  buildDemoScenarioPath('/workflows', selectedScenarioKey.value),
)
</script>

<template>
  <div class="space-y-6 pb-10">
    <div class="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(22rem,.75fr)]">
      <UCard class="surface-panel rounded-[1.75rem]">
        <p class="section-kicker">{{ scenario.eyebrow }}</p>
        <h3
          class="mt-4 max-w-2xl font-heading text-3xl font-bold tracking-[-0.04em] text-balance text-default"
        >
          {{ scenario.headline }}
        </h3>

        <div class="surface-panel-accent mt-6 rounded-[1.35rem] p-4">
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
      </UCard>

      <UCard class="surface-panel rounded-[1.75rem]">
        <div class="flex items-center justify-between gap-4">
          <p class="section-kicker">Runtime cast</p>
          <UBadge color="neutral" variant="subtle">{{ runtime.blueprints.length }} agents</UBadge>
        </div>

        <div class="mt-4 space-y-2">
          <div
            v-for="agent in runtime.blueprints"
            :key="agent.id"
            class="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/35 px-4 py-3 dark:bg-white/4"
          >
            <div class="min-w-0">
              <p class="font-semibold text-default">{{ agent.name }}</p>
              <p class="text-sm text-muted">{{ agent.role }}</p>
            </div>

            <div class="flex shrink-0 items-center gap-2">
              <UBadge color="neutral" variant="subtle">{{ agent.toolCount }}T</UBadge>
              <UBadge color="neutral" variant="subtle">{{ agent.handoffCount }}H</UBadge>
              <UBadge :color="agent.status === 'live' ? 'success' : 'warning'" variant="soft">
                {{ agent.status }}
              </UBadge>
            </div>
          </div>
        </div>
      </UCard>
    </div>

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <MetricCard v-for="metric in scenarioMetrics" :key="metric.id" :metric="metric" />
    </div>

    <div class="grid gap-6 xl:grid-cols-2">
      <UCard class="surface-panel rounded-[1.75rem]">
        <div class="flex items-center justify-between gap-4">
          <p class="section-kicker">Artifacts</p>
          <UBadge color="neutral" variant="subtle">{{ artifacts.length }} items</UBadge>
        </div>

        <div class="mt-4 space-y-2">
          <div
            v-for="artifact in artifacts.slice(0, 3)"
            :key="artifact.id"
            class="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/35 px-4 py-3 dark:bg-white/4"
          >
            <p class="font-semibold text-default">{{ artifact.title }}</p>
            <UBadge color="success" variant="soft">{{ artifact.status }}</UBadge>
          </div>
        </div>
      </UCard>

      <UCard class="surface-panel rounded-[1.75rem]">
        <div class="flex items-center justify-between gap-4">
          <p class="section-kicker">Tasks</p>
          <UBadge color="neutral" variant="subtle">{{ tasks.length }} items</UBadge>
        </div>

        <div class="mt-4 space-y-2">
          <div
            v-for="task in tasks.slice(0, 3)"
            :key="task.id"
            class="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/35 px-4 py-3 dark:bg-white/4"
          >
            <p class="font-semibold text-default">{{ task.title }}</p>
            <UBadge :color="task.status === 'ready' ? 'success' : 'warning'" variant="soft">
              {{ task.status }}
            </UBadge>
          </div>

          <div class="rounded-xl border border-dashed border-white/10 bg-white/20 px-4 py-3 dark:bg-white/4">
            <p class="text-sm text-muted">
              {{ activeContacts.map((c) => `${c.name} (${c.role})`).join(', ') }}
              &mdash; {{ systems.length }} systems, {{ knowledge.length }} sources
            </p>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>
