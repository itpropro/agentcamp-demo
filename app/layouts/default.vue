<script setup lang="ts">
const runtimeConfig = useRuntimeConfig()
const route = useRoute()
const {
  overviewMetrics,
  scenarioMetrics,
  workflowNodes,
  workflowEdges,
  systems,
  runSteps,
  provider,
  scenario,
  scenarios,
  selectedScenarioKey,
  selectScenario,
} = useDemoConsole()
const { currentSection, items } = useShellNavigation()

const heroMetrics = computed(() => {
  const path = route.path
  if (path === '/workflows') {
    return [
      { id: 'wf-nodes', label: 'Workflow nodes', value: String(workflowNodes.value.length), trend: 'Steps in orchestration path' },
      { id: 'wf-edges', label: 'Connections', value: String(workflowEdges.value.length), trend: 'Handoff edges between nodes' },
    ]
  }
  if (path === '/systems') {
    return [
      { id: 'sys-count', label: 'Active systems', value: String(systems.value.length), trend: 'Adapters in this scenario' },
      { id: 'sys-modes', label: 'Integration modes', value: String(new Set(systems.value.map(s => s.accessMode)).size), trend: 'Distinct access patterns' },
    ]
  }
  if (path === '/runs') {
    return [
      { id: 'run-steps', label: 'Run steps', value: String(runSteps.value.length), trend: 'Steps in latest trace' },
      { id: 'run-complete', label: 'Completed', value: String(runSteps.value.filter(s => s.status === 'complete').length), trend: 'Finished processing' },
    ]
  }
  const sm = scenarioMetrics.value
  return sm.length >= 2 ? sm.slice(0, 2) : overviewMetrics.value.slice(0, 2)
})
const scenarioButtons = computed(() =>
  scenarios.value.map((entry) => ({
    key: entry.key,
    label: entry.shortLabel,
  })),
)
</script>

<template>
  <div class="h-dvh">
    <UDashboardGroup :default-size="18" persistent storage="local" storage-key="agentcamp-shell">
      <UDashboardSidebar
        collapsible
        resizable
        :default-size="18"
        :max-size="22"
        :min-size="15"
        :ui="{ header: 'h-auto py-3' }"
        class="border-r border-white/10 bg-white/28 backdrop-blur-2xl dark:bg-slate-950/45"
      >
        <template #header="{ collapsed }">
          <div class="flex items-start gap-3">
            <AppLogo class="shrink-0" />

            <div v-if="!collapsed" class="min-w-0">
              <p class="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-copper-400">AgentCamp Hamburg</p>
              <h1 class="mt-1.5 font-heading text-lg font-bold tracking-tight text-default">Demo Console</h1>
              <p class="mt-1 text-xs leading-4 text-muted">
                Global AI Bootcamp 2026
              </p>
            </div>
          </div>
        </template>

        <template #default="{ collapsed }">
          <UNavigationMenu
            :collapsed="collapsed"
            color="neutral"
            highlight
            orientation="vertical"
            :items="items"
            class="data-[orientation=vertical]:w-full"
          />

          <div v-if="collapsed" class="mt-4 flex justify-center">
            <UBadge color="success" variant="soft"> {{ provider.mode }} </UBadge>
          </div>

          <div v-else class="mt-4 space-y-3">
            <div class="surface-panel rounded-[1.35rem] p-3">
              <div class="flex items-center justify-between gap-3">
                <p class="section-kicker">Stage mode</p>
                <span class="status-orb" />
              </div>
              <p class="mt-2 text-sm font-medium text-default">
                {{ runtimeConfig.public.appStage }}
              </p>
            </div>

            <div class="surface-panel rounded-[1.35rem] p-3">
              <p class="section-kicker">Scenario</p>
              <p class="mt-2 text-sm font-medium text-default">{{ scenario.label }}</p>
            </div>
          </div>
        </template>
      </UDashboardSidebar>

      <UDashboardPanel :ui="{ root: 'overflow-y-auto' }">
        <template #header>
          <UDashboardNavbar
            :icon="currentSection.icon"
            :title="currentSection.label"
            class="border-b border-white/10 bg-white/35 px-4 py-4 backdrop-blur-2xl dark:bg-slate-950/55 sm:px-6"
          >
            <template #right>
              <div class="flex items-center gap-3">
                <span class="signal-chip hidden sm:inline-flex">
                  <span class="status-orb" />
                  {{ provider.mode }} provider
                </span>
                <UColorModeButton color="neutral" variant="ghost" />
              </div>
            </template>
          </UDashboardNavbar>

          <UDashboardToolbar
            class="border-b border-white/10 bg-white/22 px-4 py-3 backdrop-blur-xl dark:bg-slate-950/40 sm:px-6"
          >
            <template #left>
              <UNavigationMenu
                arrow
                color="neutral"
                :highlight="false"
                :items="items"
                variant="link"
                class="w-full max-w-3xl"
              />
            </template>

            <template #right>
              <div class="hidden items-center gap-3 xl:flex">
                <UBadge color="neutral" variant="subtle">
                  {{ scenario.shortLabel }}
                </UBadge>
                <UBadge color="neutral" variant="subtle">
                  {{ provider.label }}
                </UBadge>
              </div>
            </template>
          </UDashboardToolbar>
        </template>

        <div class="px-4 py-6 sm:px-6">
          <div class="w-full">
            <div
              class="mb-8 grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(20rem,.8fr)] xl:items-end"
            >
              <div>
                <p class="section-kicker">{{ currentSection.eyebrow }}</p>
                <div class="mt-4 flex flex-wrap gap-2">
                  <UButton
                    v-for="entry in scenarioButtons"
                    :key="entry.key"
                    color="neutral"
                    :variant="entry.key === selectedScenarioKey ? 'solid' : 'outline'"
                    size="sm"
                    @click="selectScenario(entry.key)"
                  >
                    {{ entry.label }}
                  </UButton>
                </div>
                <h2
                  class="mt-4 max-w-4xl font-heading text-4xl font-bold tracking-[-0.045em] text-balance text-default sm:text-5xl"
                >
                  {{ scenario.label }}
                </h2>
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <div
                  v-for="metric in heroMetrics"
                  :key="metric.id"
                  class="surface-panel rounded-[1.35rem] p-4"
                >
                  <p class="section-kicker">{{ metric.label }}</p>
                  <p class="mt-3 text-2xl font-semibold tracking-tight text-default">
                    {{ metric.value }}
                  </p>
                </div>
              </div>
            </div>

            <NuxtPage />
          </div>
        </div>
      </UDashboardPanel>
    </UDashboardGroup>
  </div>
</template>
