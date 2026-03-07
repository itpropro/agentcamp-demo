<script setup lang="ts">
const { checkpoints, integrationNotes, systems } = useDemoConsole()

useSeoMeta({
  title: 'Systems',
})

const contractPrinciples = [
  'Every adapter advertises scope, trust boundary, and write permissions.',
  'Queue pressure and latency stay visible so orchestration can be explained in operational terms.',
  'Simulated RAG and simulated MCP seams stay visible instead of hiding behind generic agent language.',
]
</script>

<template>
  <div class="space-y-6 pb-10">
    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <SystemCard v-for="system in systems" :key="system.id" :system="system" />
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(18rem,.85fr)]">
      <UCard class="surface-panel rounded-[1.75rem]">
        <p class="section-kicker">Integration contract</p>
        <h3 class="mt-3 text-2xl font-semibold tracking-tight text-default">
          Adapters are part of the narrative
        </h3>

        <div class="mt-6 space-y-3">
          <div
            v-for="principle in contractPrinciples"
            :key="principle"
            class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 text-sm leading-6 text-muted dark:bg-white/4"
          >
            {{ principle }}
          </div>
        </div>
      </UCard>

      <UCard class="surface-panel rounded-[1.75rem]">
        <p class="section-kicker">Integration seams</p>

        <div class="mt-5 space-y-3">
          <div
            v-for="note in integrationNotes"
            :key="note.mode"
            class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4"
          >
            <p class="font-semibold text-default">{{ note.label }}</p>
            <p class="mt-2 text-sm leading-6 text-muted">{{ note.detail }}</p>
          </div>
        </div>
      </UCard>
    </div>

    <UCard class="surface-panel rounded-[1.75rem]">
      <p class="section-kicker">Mandatory checkpoints</p>

      <div class="mt-5 grid gap-3 lg:grid-cols-2">
        <div
          v-for="checkpoint in checkpoints"
          :key="checkpoint.id"
          class="rounded-[1.35rem] border border-white/10 bg-white/35 p-4 dark:bg-white/4"
        >
          <p class="font-semibold text-default">{{ checkpoint.label }}</p>
          <p class="mt-2 text-sm leading-6 text-muted">{{ checkpoint.description }}</p>
          <p class="mt-3 text-xs uppercase tracking-[0.18em] text-muted">{{ checkpoint.owner }}</p>
        </div>
      </div>
    </UCard>
  </div>
</template>
