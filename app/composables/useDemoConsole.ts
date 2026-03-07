import { useQuery } from '@pinia/colada'
import type { AsyncStatus } from '@pinia/colada'
import type { ComputedRef, Ref } from 'vue'
import { computed } from 'vue'
import type {
  DemoArtifact,
  DemoRuntimePreview,
  DemoCheckpoint,
  DemoIntegrationNote,
  DemoPerson,
  DemoRequest,
  DemoScenarioDetail,
  DemoScenarioKey,
  DemoScenarioSummary,
  DemoSystem,
  DemoTask,
  DemoWorkflowEdge,
  DemoWorkflowNode,
  DemoKnowledgeSource,
  DemoMetric,
  DemoOverviewResponse,
  DemoRunStep,
  DemoRuntimeResponse,
} from '~~/types/demo'
import {
  buildDemoRuntimePayloadPath,
  DEFAULT_DEMO_SCENARIO_KEY,
  readDemoScenarioKey,
} from '~~/utils/demoScenario'

import { demoOverviewQuery, demoScenarioQuery } from '../queries/demo'

const defaultOverview: DemoOverviewResponse = {
  defaultScenarioKey: DEFAULT_DEMO_SCENARIO_KEY,
  metrics: [],
  scenarios: [],
}

const defaultScenario: DemoScenarioDetail = {
  scenario: {
    key: DEFAULT_DEMO_SCENARIO_KEY,
    label: 'Loading scenario',
    shortLabel: 'Loading',
    icon: 'i-lucide-loader-circle',
    eyebrow: 'Loading',
    headline: 'Loading scenario data',
    description: 'Fetching seeded scenario data from the local demo database.',
    ownerTeam: 'AgentCamp',
    requestLabel: 'Loading request',
    requestPreview: '',
    taskCount: 0,
    artifactCount: 0,
    unresolvedCount: 0,
  },
  request: {
    id: 'loading',
    requesterName: '',
    requesterRole: '',
    channel: '',
    message: '',
    category: '',
    topic: '',
    priority: '',
    ownerTeam: '',
    missingInfo: [],
    status: '',
    extractedSummary: '',
  },
  metrics: [],
  systems: [],
  knowledge: [],
  tasks: [],
  artifacts: [],
  contacts: [],
  runSteps: [],
  checkpoints: [],
  integrationNotes: [],
  workflowNodes: [],
  workflowEdges: [],
  runtime: {
    provider: {
      mode: 'simulated',
      label: 'Loading provider',
      description: 'Runtime metadata is loading.',
    },
    router: '',
    specialists: [],
    blueprints: [],
  },
}

const defaultRuntime: DemoRuntimeResponse = {
  scenarioKey: DEFAULT_DEMO_SCENARIO_KEY,
  ...defaultScenario.runtime,
  runSteps: [],
  artifacts: [],
}

interface UseDemoConsoleState {
  selectedScenarioKey: ComputedRef<DemoScenarioKey>
  pending: ComputedRef<boolean>
  statuses: {
    overview: Ref<AsyncStatus>
    scenario: Ref<AsyncStatus>
  }
  metrics: ComputedRef<DemoMetric[]>
  overviewMetrics: ComputedRef<DemoMetric[]>
  scenarioMetrics: ComputedRef<DemoMetric[]>
  scenarios: ComputedRef<DemoScenarioSummary[]>
  scenario: ComputedRef<DemoScenarioSummary>
  request: ComputedRef<DemoRequest>
  systems: ComputedRef<DemoSystem[]>
  knowledge: ComputedRef<DemoKnowledgeSource[]>
  tasks: ComputedRef<DemoTask[]>
  artifacts: ComputedRef<DemoArtifact[]>
  contacts: ComputedRef<DemoPerson[]>
  runSteps: ComputedRef<DemoRunStep[]>
  checkpoints: ComputedRef<DemoCheckpoint[]>
  integrationNotes: ComputedRef<DemoIntegrationNote[]>
  workflowNodes: ComputedRef<DemoWorkflowNode[]>
  workflowEdges: ComputedRef<DemoWorkflowEdge[]>
  runtime: ComputedRef<DemoRuntimeResponse>
  runtimePreview: ComputedRef<DemoRuntimePreview>
  provider: ComputedRef<DemoRuntimePreview['provider']>
  runtimePayloadUrl: ComputedRef<string>
  selectScenario: (scenarioKey: string) => Promise<void>
  refreshAll: () => Promise<void>
}

export function useDemoConsole(): UseDemoConsoleState {
  const requestFetch = useRequestFetch()
  const route = useRoute()
  const { data: overviewBootstrap } = useAsyncData('demo-overview-bootstrap', () =>
    requestFetch<DemoOverviewResponse>('/api/demo/overview'),
  )

  const {
    data: overview,
    asyncStatus: overviewStatus,
    refresh: refreshOverview,
  } = useQuery({
    ...demoOverviewQuery(requestFetch),
    initialData: () => overviewBootstrap.value,
  })

  const selectedScenarioKey = computed<DemoScenarioKey>(() => {
    const queryValue = readDemoScenarioKey(route.query.scenario)
    const availableKeys =
      overview.value?.scenarios.map((scenario) => scenario.key) ??
      overviewBootstrap.value?.scenarios.map((scenario) => scenario.key) ??
      []
    if (availableKeys.length > 0 && !availableKeys.includes(queryValue)) {
      return (
        overview.value?.defaultScenarioKey ??
        overviewBootstrap.value?.defaultScenarioKey ??
        DEFAULT_DEMO_SCENARIO_KEY
      )
    }

    return queryValue
  })

  const { data: scenarioBootstrap } = useAsyncData(
    () => `demo-scenario-bootstrap:${selectedScenarioKey.value}`,
    () => requestFetch<DemoScenarioDetail>(`/api/demo/scenarios/${selectedScenarioKey.value}`),
  )

  const {
    data: scenarioDetail,
    asyncStatus: scenarioStatus,
    refresh: refreshScenario,
  } = useQuery(() => {
    const key = selectedScenarioKey.value
    return {
      ...demoScenarioQuery(key, requestFetch),
      initialData: () =>
        scenarioBootstrap.value?.scenario.key === key ? scenarioBootstrap.value : undefined,
    }
  })

  onServerPrefetch(async () => {
    await Promise.all([refreshOverview(), refreshScenario()])
  })

  const pending = computed(() => {
    return [overviewStatus.value, scenarioStatus.value].some((status) => status === 'loading')
  })

  async function selectScenario(scenarioKey: string): Promise<void> {
    await navigateTo(
      {
        query: {
          ...route.query,
          scenario: scenarioKey,
        },
      },
      { replace: true },
    )
  }

  async function refreshAll(): Promise<void> {
    await refreshOverview()
    await refreshScenario()
  }

  const runtimePreview = computed(() => scenarioDetail.value?.runtime ?? defaultScenario.runtime)

  return {
    selectedScenarioKey,
    pending,
    statuses: {
      overview: overviewStatus,
      scenario: scenarioStatus,
    },
    metrics: computed(() => overview.value?.metrics ?? defaultOverview.metrics),
    overviewMetrics: computed(() => overview.value?.metrics ?? defaultOverview.metrics),
    scenarioMetrics: computed(() => scenarioDetail.value?.metrics ?? defaultScenario.metrics),
    scenarios: computed(() => overview.value?.scenarios ?? defaultOverview.scenarios),
    scenario: computed(() => scenarioDetail.value?.scenario ?? defaultScenario.scenario),
    request: computed(() => scenarioDetail.value?.request ?? defaultScenario.request),
    systems: computed(() => scenarioDetail.value?.systems ?? defaultScenario.systems),
    knowledge: computed(() => scenarioDetail.value?.knowledge ?? defaultScenario.knowledge),
    tasks: computed(() => scenarioDetail.value?.tasks ?? defaultScenario.tasks),
    artifacts: computed(() => scenarioDetail.value?.artifacts ?? defaultScenario.artifacts),
    contacts: computed(() => scenarioDetail.value?.contacts ?? defaultScenario.contacts),
    runSteps: computed(() => scenarioDetail.value?.runSteps ?? defaultScenario.runSteps),
    checkpoints: computed(() => scenarioDetail.value?.checkpoints ?? defaultScenario.checkpoints),
    integrationNotes: computed(
      () => scenarioDetail.value?.integrationNotes ?? defaultScenario.integrationNotes,
    ),
    workflowNodes: computed(
      () => scenarioDetail.value?.workflowNodes ?? defaultScenario.workflowNodes,
    ),
    workflowEdges: computed(
      () => scenarioDetail.value?.workflowEdges ?? defaultScenario.workflowEdges,
    ),
    runtime: computed(() => ({
      scenarioKey: scenarioDetail.value?.scenario.key ?? defaultRuntime.scenarioKey,
      ...runtimePreview.value,
      runSteps: scenarioDetail.value?.runSteps ?? defaultRuntime.runSteps,
      artifacts: scenarioDetail.value?.artifacts ?? defaultRuntime.artifacts,
    })),
    runtimePreview,
    provider: computed(() => runtimePreview.value.provider),
    runtimePayloadUrl: computed(() => buildDemoRuntimePayloadPath(selectedScenarioKey.value)),
    selectScenario,
    refreshAll,
  }
}
