<script setup lang="ts">
const { checkpoints, runtime, workflowEdges, workflowNodes } = useDemoConsole()
const { activeStepKey } = useAgentRun()

useSeoMeta({
  title: 'Workflows',
})
</script>

<template>
  <div class="space-y-6 pb-10">
    <UCard class="surface-panel rounded-[1.75rem]">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p class="section-kicker">Workflow canvas</p>
        <div class="flex flex-wrap gap-2">
          <UBadge color="neutral" variant="subtle"> {{ workflowNodes.length }} nodes </UBadge>
          <UBadge color="neutral" variant="subtle"> {{ workflowEdges.length }} edges </UBadge>
        </div>
      </div>

      <div class="mt-4">
        <WorkflowCanvas :edges="workflowEdges" :nodes="workflowNodes" :active-node-id="activeStepKey" />
      </div>
    </UCard>

    <div class="grid gap-6 lg:grid-cols-2">
      <UCard class="surface-panel rounded-[1.75rem]">
        <p class="section-kicker">Handoff choreography</p>
        <div class="mt-4 space-y-2">
          <div
            v-for="agent in runtime.blueprints"
            :key="agent.id"
            class="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/35 px-4 py-3 dark:bg-white/4"
          >
            <div class="min-w-0">
              <p class="font-semibold text-default">{{ agent.name }}</p>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              <UBadge color="neutral" variant="subtle">{{ agent.toolCount }}T</UBadge>
              <UBadge color="neutral" variant="subtle">{{ agent.handoffCount }}H</UBadge>
            </div>
          </div>
        </div>
      </UCard>

      <UCard class="surface-panel rounded-[1.75rem]">
        <p class="section-kicker">Gates</p>
        <div class="mt-4 space-y-2">
          <div
            v-for="checkpoint in checkpoints"
            :key="checkpoint.id"
            class="rounded-xl border border-white/10 bg-white/35 px-4 py-3 dark:bg-white/4"
          >
            <p class="font-semibold text-default">{{ checkpoint.label }}</p>
            <p class="mt-1 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-muted">
              {{ checkpoint.owner }}
            </p>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>
