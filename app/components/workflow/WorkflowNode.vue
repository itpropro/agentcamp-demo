<script setup lang="ts">
import { Handle, Position, type NodeProps } from '@vue-flow/core'
import type { DemoWorkflowNodeData } from '~~/types/demo'

const props = defineProps<NodeProps<DemoWorkflowNodeData>>()

const statusMap: Record<DemoWorkflowNodeData['status'], { className: string; label: string }> = {
  active: {
    className: 'border-electric-400/25 bg-electric-500/10 text-electric-800 dark:text-electric-200',
    label: 'Live',
  },
  complete: {
    className: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200',
    label: 'Done',
  },
  guarded: {
    className: 'border-copper-400/25 bg-copper-500/10 text-copper-900 dark:text-copper-100',
    label: 'Guarded',
  },
  human: {
    className: 'border-amber-400/25 bg-amber-500/10 text-amber-900 dark:text-amber-100',
    label: 'Human',
  },
}
</script>

<template>
  <div
    class="min-w-60 rounded-[1.35rem] border border-white/12 bg-slate-950/95 p-4 text-white shadow-[0_18px_45px_-28px_rgba(8,15,35,0.95)] dark:bg-slate-950/90"
  >
    <Handle type="target" :position="Position.Left" />

    <div class="flex items-start justify-between gap-4">
      <div>
        <p class="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-copper-200/80">
          {{ props.data.phase }}
        </p>
        <h3 class="mt-2 text-sm font-semibold tracking-wide">
          {{ props.data.label }}
        </h3>
      </div>

      <span
        class="rounded-full border px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em]"
        :class="statusMap[props.data.status].className"
      >
        {{ statusMap[props.data.status].label }}
      </span>
    </div>

    <p class="mt-3 text-xs leading-5 text-slate-300">
      {{ props.data.detail }}
    </p>

    <div
      class="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3 font-mono text-[0.66rem] uppercase tracking-[0.18em] text-slate-400"
    >
      <span>{{ props.data.owner }}</span>
      <span>{{ props.data.system }}</span>
    </div>

    <Handle type="source" :position="Position.Right" />
  </div>
</template>
