import type { Edge, Node } from '@vue-flow/core'

export type DemoTone = 'primary' | 'success' | 'warning' | 'info'
export type DemoScenarioKey = 'speaker-support' | 'planning-status'

export type DemoIntegrationMode =
  | 'app-db'
  | 'simulated-rag'
  | 'simulated-mcp'
  | 'simulated-ai'
  | 'live-ready-ai'

export type DemoStatus = 'healthy' | 'degraded' | 'buffering'
export type DemoStepStatus = 'active' | 'guarded' | 'human' | 'complete'

export interface DemoMetric {
  id: string
  label: string
  value: string
  detail: string
  trend: string
  tone: DemoTone
}

export interface DemoAgentTool {
  name: string
  description: string
  system: string
  integrationMode: DemoIntegrationMode
}

export interface DemoAgentBlueprint {
  id: string
  name: string
  role: string
  summary: string
  status: string
  toolCount: number
  handoffCount: number
  systems: string[]
}

export interface DemoScenarioSummary {
  key: DemoScenarioKey
  label: string
  shortLabel: string
  icon: string
  eyebrow: string
  headline: string
  description: string
  ownerTeam: string
  requestLabel: string
  requestPreview: string
  taskCount: number
  artifactCount: number
  unresolvedCount: number
}

export interface DemoSystem {
  id: string
  key: string
  name: string
  category: string
  summary: string
  status: DemoStatus
  trustBoundary: string
  accessMode: string
  integrationMode: DemoIntegrationMode
  capabilities: string[]
  latencyMs: number
  queueDepth: number
  load: number
}

export interface DemoPerson {
  id: string
  name: string
  role: string
  team: string
  email: string
  kind: string
  note: string
}

export interface DemoKnowledgeSource {
  id: string
  title: string
  sourceType: string
  canonicalPath: string
  summary: string
  content: string
  tags: string[]
  integrationMode: DemoIntegrationMode
  retrievalReason: string
}

export interface DemoRequest {
  id: string
  requesterName: string
  requesterRole: string
  channel: string
  message: string
  category: string
  topic: string
  priority: string
  ownerTeam: string
  missingInfo: string[]
  status: string
  extractedSummary: string
}

export interface DemoTask {
  id: string
  title: string
  description: string
  ownerName: string
  ownerTeam: string
  priority: string
  status: string
  dueLabel: string
  taskType: string
}

export interface DemoArtifact {
  id: string
  artifactType: string
  title: string
  summary: string
  body: string
  ownerName: string
  ownerTeam: string
  status: string
}

export interface DemoRunStep {
  id: string
  stepKey: string
  label: string
  phase: string
  ownerLabel: string
  detail: string
  stepType: string
  integrationMode: DemoIntegrationMode
  status: DemoStepStatus
  systemKeys: readonly string[]
  outputLabel: string
}

export interface DemoCheckpoint {
  id: string
  label: string
  description: string
  owner: string
}

export interface DemoIntegrationNote {
  mode: DemoIntegrationMode
  label: string
  detail: string
}

export interface DemoWorkflowNodeData {
  label: string
  owner: string
  system: string
  phase: string
  detail: string
  status: DemoStepStatus
}

export type DemoWorkflowNode = Node<DemoWorkflowNodeData>
export type DemoWorkflowEdge = Edge

export interface DemoShellSection {
  label: string
  to: string
  icon: string
  eyebrow: string
  headline: string
  description: string
  badge?: string
}

export interface DemoOverviewResponse {
  defaultScenarioKey: DemoScenarioKey
  metrics: DemoMetric[]
  scenarios: DemoScenarioSummary[]
}

export interface DemoAiProviderSummary {
  mode: 'simulated' | 'live-ready'
  label: string
  description: string
}

export interface DemoRuntimePreview {
  provider: DemoAiProviderSummary
  router: string
  specialists: string[]
  blueprints: DemoAgentBlueprint[]
}

export interface DemoRuntimeResponse extends DemoRuntimePreview {
  scenarioKey: DemoScenarioKey
  runSteps: DemoRunStep[]
  artifacts: DemoArtifact[]
}

export interface DemoKnowledgeResponse {
  scenarioKey: DemoScenarioKey
  requestSummary: string
  items: DemoKnowledgeSource[]
}

export interface DemoScenarioDetail {
  scenario: DemoScenarioSummary
  request: DemoRequest
  metrics: DemoMetric[]
  systems: DemoSystem[]
  knowledge: DemoKnowledgeSource[]
  tasks: DemoTask[]
  artifacts: DemoArtifact[]
  contacts: DemoPerson[]
  runSteps: DemoRunStep[]
  checkpoints: DemoCheckpoint[]
  integrationNotes: DemoIntegrationNote[]
  workflowNodes: DemoWorkflowNode[]
  workflowEdges: DemoWorkflowEdge[]
  runtime: DemoRuntimePreview
}

export interface DemoRunStepEvent {
  event: 'step'
  step: DemoRunStep
}

export interface DemoRunAgentEvent {
  event: 'agent'
  agentName: string
}

export interface DemoRunDoneEvent {
  event: 'done'
  finalOutput: string
}

export interface DemoRunErrorEvent {
  event: 'error'
  message: string
}

export type DemoRunSSEEvent =
  | DemoRunStepEvent
  | DemoRunAgentEvent
  | DemoRunDoneEvent
  | DemoRunErrorEvent
