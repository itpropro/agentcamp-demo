import type { DemoAiProviderSummary } from '../../types/demo'

export function getDemoAiProviderSummary(): DemoAiProviderSummary {
  const runtimeConfig = typeof useRuntimeConfig === 'function' ? useRuntimeConfig() : null
  const hasApiKey = runtimeConfig?.openaiApiKey.trim() !== ''
  const liveRequested = runtimeConfig?.aiProviderMode === 'live'

  if (hasApiKey && liveRequested) {
    return {
      mode: 'live-ready',
      label: 'Live provider ready',
      description:
        'A server-side API key is configured. The orchestration layer can later switch from deterministic demo outputs to a real online AI provider without changing the UI contract.',
    }
  }

  return {
    mode: 'simulated',
    label: 'Deterministic demo mode',
    description:
      'The shell is currently using simulated orchestration outputs so the demo stays stable while preserving the same provider seam for later live execution.',
  }
}
