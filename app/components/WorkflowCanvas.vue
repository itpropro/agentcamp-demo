<script setup lang="ts">
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { useVueFlow, VueFlow } from '@vue-flow/core'
import { MiniMap } from '@vue-flow/minimap'
import { shallowRef, watch } from 'vue'
import type { DemoWorkflowEdge, DemoWorkflowNode, DemoWorkflowNodeData } from '~~/types/demo'

import WorkflowNode from './workflow/WorkflowNode.vue'

const props = defineProps<{
  nodes: DemoWorkflowNode[]
  edges: DemoWorkflowEdge[]
  activeNodeId?: string
}>()

function cloneNodes(nodes: DemoWorkflowNode[], activeId?: string): DemoWorkflowNode[] {
  return nodes.map((node) => {
    const data: DemoWorkflowNodeData = node.data ?? {
      label: '',
      owner: '',
      system: '',
      phase: '',
      detail: '',
      status: 'active',
    }

    return {
      ...node,
      class: node.id === activeId ? 'workflow-node-active' : '',
      data: {
        label: data.label,
        owner: data.owner,
        system: data.system,
        phase: data.phase,
        detail: data.detail,
        status: data.status,
      },
    }
  })
}

function cloneEdges(edges: DemoWorkflowEdge[]): DemoWorkflowEdge[] {
  return edges.map((edge) => ({ ...edge }))
}

const localNodes = shallowRef(cloneNodes(props.nodes, props.activeNodeId))
const localEdges = shallowRef(cloneEdges(props.edges))

const { fitView } = useVueFlow()

watch(
  [() => props.nodes, () => props.edges, () => props.activeNodeId],
  ([nodes, edges, activeId]) => {
    localNodes.value = cloneNodes(nodes, activeId)
    localEdges.value = cloneEdges(edges)
    nextTick(() => fitView({ padding: 0.15 }))
  },
  { deep: true },
)

const nodeTypes = {
  workflow: WorkflowNode,
}
</script>

<template>
  <ClientOnly>
    <div
      class="workflow-shell h-[28rem] overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/20 dark:bg-white/4"
      @wheel.prevent
    >
      <VueFlow
        v-model:nodes="localNodes"
        v-model:edges="localEdges"
        :node-types="nodeTypes"
        class="h-full"
        :default-edge-options="{ animated: true, type: 'smoothstep' }"
        :elements-selectable="false"
        :fit-view-on-init="true"
        :fit-view-options="{ padding: 0.15 }"
        :max-zoom="1.4"
        :min-zoom="0.4"
        :nodes-draggable="false"
        :prevent-scrolling="true"
        :zoom-on-scroll="true"
      >
        <Background :gap="32" pattern-color="var(--workflow-grid)" :size="0.9" />
        <MiniMap pannable zoomable />
        <Controls position="bottom-right" />
      </VueFlow>
    </div>

    <template #fallback>
      <div
        class="surface-panel flex h-[28rem] items-center justify-center rounded-[1.75rem] border border-white/10"
      >
        <p class="font-mono text-sm uppercase tracking-[0.24em] text-muted">
          Loading workflow surface
        </p>
      </div>
    </template>
  </ClientOnly>
</template>

<style>
.workflow-node-active .vue-flow__node {
  animation: node-pulse 1.5s ease-in-out infinite;
}

.workflow-node-active {
  filter: drop-shadow(0 0 12px rgb(213 82 43 / 0.6));
  animation: node-pulse 1.5s ease-in-out infinite;
}

@keyframes node-pulse {
  0%,
  100% {
    filter: drop-shadow(0 0 8px rgb(213 82 43 / 0.4));
  }
  50% {
    filter: drop-shadow(0 0 18px rgb(213 82 43 / 0.7));
  }
}
</style>
