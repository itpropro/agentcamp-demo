<script setup lang="ts">
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { VueFlow } from '@vue-flow/core'
import { MiniMap } from '@vue-flow/minimap'
import { shallowRef, watch } from 'vue'
import type { DemoWorkflowEdge, DemoWorkflowNode, DemoWorkflowNodeData } from '~~/types/demo'

import WorkflowNode from './workflow/WorkflowNode.vue'

const props = defineProps<{
  nodes: DemoWorkflowNode[]
  edges: DemoWorkflowEdge[]
}>()

function cloneNodes(nodes: DemoWorkflowNode[]): DemoWorkflowNode[] {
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

const localNodes = shallowRef(cloneNodes(props.nodes))
const localEdges = shallowRef(cloneEdges(props.edges))

watch(
  [() => props.nodes, () => props.edges],
  ([nodes, edges]) => {
    localNodes.value = cloneNodes(nodes)
    localEdges.value = cloneEdges(edges)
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
      class="workflow-shell h-[34rem] overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/20 dark:bg-white/4"
    >
      <VueFlow
        v-model:nodes="localNodes"
        v-model:edges="localEdges"
        :node-types="nodeTypes"
        class="h-full"
        :default-edge-options="{ animated: true, type: 'smoothstep' }"
        :elements-selectable="false"
        :fit-view-on-init="true"
        :fit-view-options="{ padding: 0.3 }"
        :max-zoom="1.4"
        :min-zoom="0.55"
        :nodes-draggable="false"
        :zoom-on-scroll="false"
      >
        <Background :gap="32" pattern-color="var(--workflow-grid)" :size="0.9" />
        <MiniMap pannable zoomable />
        <Controls position="bottom-right" />
      </VueFlow>
    </div>

    <template #fallback>
      <div
        class="surface-panel flex h-[34rem] items-center justify-center rounded-[1.75rem] border border-white/10"
      >
        <p class="font-mono text-sm uppercase tracking-[0.24em] text-muted">
          Loading workflow surface
        </p>
      </div>
    </template>
  </ClientOnly>
</template>
