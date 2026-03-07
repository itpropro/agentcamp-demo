<script setup lang="ts">
const { checkpoints, runtime, workflowEdges, workflowNodes } = useDemoConsole()

useSeoMeta({
  title: 'Workflows',
})
</script>

<template>
  <div class="space-y-6 pb-10">
    <div class="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(20rem,.78fr)]">
      <UCard class="surface-panel rounded-[1.75rem]">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="section-kicker">Workflow canvas</p>
            <h3 class="mt-3 text-2xl font-semibold tracking-tight text-default">
              Handoffs stay visible enough to narrate live
            </h3>
          </div>

          <div class="flex flex-wrap gap-2">
            <UBadge color="neutral" variant="subtle"> {{ workflowNodes.length }} nodes </UBadge>
            <UBadge color="neutral" variant="subtle"> {{ workflowEdges.length }} edges </UBadge>
          </div>
        </div>

        <div class="mt-6">
          <WorkflowCanvas :edges="workflowEdges" :nodes="workflowNodes" />
        </div>
      </UCard>

      <div class="space-y-6">
        <UCard class="surface-panel rounded-[1.75rem]">
          <p class="section-kicker">Handoff choreography</p>
          <div class="mt-5 space-y-3">
            <div
              v-for="agent in runtime.blueprints"
              :key="agent.id"
              class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4"
            >
              <div class="flex items-center justify-between gap-3">
                <p class="font-semibold text-default">
                  {{ agent.name }}
                </p>
                <UBadge color="neutral" variant="subtle">
                  {{ agent.handoffCount }} handoffs
                </UBadge>
              </div>

              <p class="mt-2 text-sm leading-6 text-muted">
                {{ agent.summary }}
              </p>

              <div class="mt-4 flex flex-wrap gap-2">
                <UBadge color="neutral" variant="subtle">{{ agent.toolCount }} tools</UBadge>
                <UBadge
                  v-for="system in agent.systems"
                  :key="system"
                  color="neutral"
                  variant="subtle"
                >
                  {{ system }}
                </UBadge>
              </div>
            </div>
          </div>
        </UCard>

        <UCard class="surface-panel rounded-[1.75rem]">
          <p class="section-kicker">Gates that stop silent failure</p>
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
              <p class="mt-3 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-muted">
                {{ checkpoint.owner }}
              </p>
            </div>
          </div>
        </UCard>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <UCard class="surface-panel rounded-[1.75rem]">
        <p class="section-kicker">Why this works on stage</p>
        <div class="mt-5 space-y-4 text-sm leading-7 text-muted">
          <p>
            The graph keeps the talk grounded in systems thinking: tools are attached to named
            agents, not scattered around a hidden backend.
          </p>
          <p>
            Explicit human gates give you a natural place to pause, explain governance, and contrast
            autonomy with accountability.
          </p>
        </div>
      </UCard>

      <UCard class="surface-panel rounded-[1.75rem]">
        <p class="section-kicker">What the audience sees</p>
        <div class="mt-5 grid gap-3 sm:grid-cols-2">
          <div class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4">
            <p class="font-semibold text-default">Routing is concrete</p>
            <p class="mt-2 text-sm leading-6 text-muted">
              The router wakes domain agents based on the process, not on vague prompt intent.
            </p>
          </div>
          <div class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4">
            <p class="font-semibold text-default">Systems stay named</p>
            <p class="mt-2 text-sm leading-6 text-muted">
              Each node labels the operational system the audience already recognizes.
            </p>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>
