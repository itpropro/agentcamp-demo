import { defineQueryOptions } from '@pinia/colada'
import type { DefineQueryOptionsTagged } from '@pinia/colada'
import type {
  DemoKnowledgeResponse,
  DemoOverviewResponse,
  DemoRuntimeResponse,
  DemoScenarioDetail,
} from '~~/types/demo'

type DemoFetcher = <T>(url: string, options?: Parameters<typeof $fetch>[1]) => Promise<T>

export const DEMO_QUERY_KEYS = {
  overview: () => ['demo', 'overview'] as const,
  scenario: (scenarioKey: string) => ['demo', 'scenario', scenarioKey] as const,
  runtime: (scenarioKey: string) => ['demo', 'runtime', scenarioKey] as const,
  knowledge: (scenarioKey: string) => ['demo', 'knowledge', scenarioKey] as const,
}

export function demoOverviewQuery(
  fetcher: DemoFetcher = $fetch,
): DefineQueryOptionsTagged<DemoOverviewResponse> {
  return defineQueryOptions({
    key: DEMO_QUERY_KEYS.overview(),
    query: async () => fetcher<DemoOverviewResponse>('/api/demo/overview'),
  })
}

export function demoScenarioQuery(
  scenarioKey: string,
  fetcher: DemoFetcher = $fetch,
): DefineQueryOptionsTagged<DemoScenarioDetail> {
  return defineQueryOptions({
    key: DEMO_QUERY_KEYS.scenario(scenarioKey),
    query: async () => fetcher<DemoScenarioDetail>(`/api/demo/scenarios/${scenarioKey}`),
  })
}

export function demoRuntimeQuery(
  scenarioKey: string,
  fetcher: DemoFetcher = $fetch,
): DefineQueryOptionsTagged<DemoRuntimeResponse> {
  return defineQueryOptions({
    key: DEMO_QUERY_KEYS.runtime(scenarioKey),
    query: async () => fetcher<DemoRuntimeResponse>(`/api/demo/runtime/${scenarioKey}`),
  })
}

export function demoKnowledgeQuery(
  scenarioKey: string,
  fetcher: DemoFetcher = $fetch,
): DefineQueryOptionsTagged<DemoKnowledgeResponse> {
  return defineQueryOptions({
    key: DEMO_QUERY_KEYS.knowledge(scenarioKey),
    query: async () => fetcher<DemoKnowledgeResponse>(`/api/demo/knowledge/${scenarioKey}`),
  })
}
