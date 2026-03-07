import type { DemoScenarioKey } from '~~/types/demo'

export const DEMO_SCENARIO_KEYS = ['speaker-support', 'planning-status'] as const
export const DEFAULT_DEMO_SCENARIO_KEY: DemoScenarioKey = 'speaker-support'

export function isDemoScenarioKey(value: unknown): value is DemoScenarioKey {
  return typeof value === 'string' && DEMO_SCENARIO_KEYS.includes(value as DemoScenarioKey)
}

export function readDemoScenarioKey(value: unknown): DemoScenarioKey {
  return isDemoScenarioKey(value) ? value : DEFAULT_DEMO_SCENARIO_KEY
}

export function buildDemoRuntimePayloadPath(scenarioKey: DemoScenarioKey): string {
  return `/api/agent-runtime?scenario=${encodeURIComponent(scenarioKey)}`
}

export function buildDemoScenarioPath(path: string, scenarioKey: DemoScenarioKey): string {
  return `${path}?scenario=${encodeURIComponent(scenarioKey)}`
}
