import type { DemoIntegrationMode } from '~~/types/demo'

const DEMO_INTEGRATION_LABELS: Record<DemoIntegrationMode, string> = {
  'app-db': 'App DB',
  'live-ready-ai': 'Live-ready AI',
  'simulated-ai': 'Simulated AI',
  'simulated-mcp': 'Simulated MCP',
  'simulated-rag': 'Simulated RAG',
}

export function getDemoIntegrationLabel(mode: DemoIntegrationMode): string {
  return DEMO_INTEGRATION_LABELS[mode]
}

export function getDemoIntegrationDetail(mode: DemoIntegrationMode): string {
  switch (mode) {
    case 'simulated-rag':
      return 'Grounded knowledge retrieval is simulated locally today, but the retrieval contract is ready for a real vector or document system later.'
    case 'simulated-mcp':
      return 'This step simulates an MCP-style external tool interaction while keeping the response shape stable for a later live integration.'
    case 'live-ready-ai':
      return 'The UI already exposes the server-side seam that can later call a real online AI provider via API key.'
    case 'simulated-ai':
      return 'The orchestration decision is deterministic for the demo, but it follows the same multi-step structure as a live agent run.'
    case 'app-db':
      return 'This step writes or reads state directly from the application database.'
  }
}
