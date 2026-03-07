import { asc, eq } from 'drizzle-orm'

import type {
  DemoArtifact,
  DemoRuntimePreview,
  DemoCheckpoint,
  DemoIntegrationMode,
  DemoIntegrationNote,
  DemoKnowledgeResponse,
  DemoKnowledgeSource,
  DemoMetric,
  DemoOverviewResponse,
  DemoPerson,
  DemoRequest,
  DemoScenarioKey,
  DemoRuntimeResponse,
  DemoRunStep,
  DemoScenarioDetail,
  DemoScenarioSummary,
  DemoSystem,
  DemoTask,
  DemoWorkflowEdge,
  DemoWorkflowNode,
  DemoWorkflowNodeData,
} from '../../types/demo'
import { getDemoIntegrationDetail, getDemoIntegrationLabel } from '../../utils/demoIntegration'
import { DEFAULT_DEMO_SCENARIO_KEY } from '../../utils/demoScenario'
import { createScenarioAgentRuntime } from '../ai/agentBlueprints'
import { getDemoAiProviderSummary } from '../ai/provider'
import { useDb } from '../db'
import { schema } from '../db'

type ScenarioRow = typeof schema.demoScenarios.$inferSelect
type SystemRow = typeof schema.demoSystems.$inferSelect
type PersonRow = typeof schema.demoPeople.$inferSelect
type KnowledgeRow = typeof schema.demoKnowledgeSources.$inferSelect
type RequestRow = typeof schema.demoRequests.$inferSelect
type TaskRow = typeof schema.demoTasks.$inferSelect
type ArtifactRow = typeof schema.demoArtifacts.$inferSelect
type RunStepRow = typeof schema.demoRunSteps.$inferSelect

interface ScenarioBundle {
  artifacts: ArtifactRow[]
  knowledgeSources: KnowledgeRow[]
  people: PersonRow[]
  request: RequestRow
  runSteps: RunStepRow[]
  scenario: ScenarioRow
  systems: SystemRow[]
  tasks: TaskRow[]
}

function parseStringArray(value: string): string[] {
  const parsed: unknown = JSON.parse(value)
  if (!Array.isArray(parsed)) {
    return []
  }

  return parsed.filter((entry): entry is string => typeof entry === 'string')
}

function toSystem(row: SystemRow): DemoSystem {
  return {
    id: row.id,
    key: row.key,
    name: row.name,
    category: row.category,
    summary: row.summary,
    status: row.status as DemoSystem['status'],
    trustBoundary: row.trustBoundary,
    accessMode: row.accessMode,
    integrationMode: row.integrationMode as DemoIntegrationMode,
    capabilities: parseStringArray(row.capabilitiesJson),
    latencyMs: row.latencyMs,
    queueDepth: row.queueDepth,
    load: row.load,
  }
}

function toPerson(row: PersonRow): DemoPerson {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    team: row.team,
    email: row.email,
    kind: row.kind,
    note: row.note,
  }
}

function toRequest(row: RequestRow): DemoRequest {
  return {
    id: row.id,
    requesterName: row.requesterName,
    requesterRole: row.requesterRole,
    channel: row.channel,
    message: row.message,
    category: row.category,
    topic: row.topic,
    priority: row.priority,
    ownerTeam: row.ownerTeam,
    missingInfo: parseStringArray(row.missingInfoJson),
    status: row.status,
    extractedSummary: row.extractedSummary,
  }
}

function toTask(row: TaskRow): DemoTask {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    ownerName: row.ownerName,
    ownerTeam: row.ownerTeam,
    priority: row.priority,
    status: row.status,
    dueLabel: row.dueLabel,
    taskType: row.taskType,
  }
}

function toArtifact(row: ArtifactRow): DemoArtifact {
  return {
    id: row.id,
    artifactType: row.artifactType,
    title: row.title,
    summary: row.summary,
    body: row.body,
    ownerName: row.ownerName,
    ownerTeam: row.ownerTeam,
    status: row.status,
  }
}

function toRunStep(row: RunStepRow): DemoRunStep {
  return {
    id: row.id,
    stepKey: row.stepKey,
    label: row.label,
    phase: row.phase,
    ownerLabel: row.ownerLabel,
    detail: row.detail,
    stepType: row.stepType,
    integrationMode: row.integrationMode as DemoIntegrationMode,
    status: row.status as DemoRunStep['status'],
    systemKeys: parseStringArray(row.systemKeysJson),
    outputLabel: row.outputLabel,
  }
}

function createRetrievalReason(request: RequestRow, source: KnowledgeRow): string {
  const requestTokens = `${request.message} ${request.topic}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 4)

  const haystack =
    `${source.title} ${source.summary} ${source.content} ${source.tagsJson}`.toLowerCase()
  const matchedTokens = requestTokens.filter((token, index) => {
    return requestTokens.indexOf(token) === index && haystack.includes(token)
  })

  if (matchedTokens.length === 0) {
    return 'Used as supporting internal context for the current scenario.'
  }

  return `Matched on ${matchedTokens.slice(0, 3).join(', ')}.`
}

function toKnowledgeSource(request: RequestRow, row: KnowledgeRow): DemoKnowledgeSource {
  return {
    id: row.id,
    title: row.title,
    sourceType: row.sourceType,
    canonicalPath: row.canonicalPath,
    summary: row.summary,
    content: row.content,
    tags: parseStringArray(row.tagsJson),
    integrationMode: row.integrationMode as DemoIntegrationMode,
    retrievalReason: createRetrievalReason(request, row),
  }
}

function toScenarioSummary(
  row: ScenarioRow,
  request: RequestRow,
  tasks: TaskRow[],
  artifacts: ArtifactRow[],
): DemoScenarioSummary {
  const unresolvedCount = tasks.filter(
    (task) => task.status !== 'ready' && task.status !== 'published',
  ).length

  return {
    key: row.key as DemoScenarioKey,
    label: row.label,
    shortLabel: row.shortLabel,
    icon: row.icon,
    eyebrow: row.eyebrow,
    headline: row.headline,
    description: row.description,
    ownerTeam: row.ownerTeam,
    requestLabel: row.requestLabel,
    requestPreview: request.message,
    taskCount: tasks.length,
    artifactCount: artifacts.length,
    unresolvedCount,
  }
}

function buildScenarioMetrics(bundle: ScenarioBundle): DemoMetric[] {
  const unresolvedTasks = bundle.tasks.filter(
    (task) => task.status === 'open' || task.status === 'at risk',
  ).length
  const simulatedIntegrationCount = bundle.runSteps.filter(
    (step) => step.integrationMode !== 'app-db',
  ).length

  return [
    {
      id: `${bundle.scenario.key}-tasks`,
      label: 'Open work items',
      value: String(bundle.tasks.length),
      detail: 'Structured internal work created or aggregated for this scenario.',
      trend: `${unresolvedTasks} unresolved`,
      tone: unresolvedTasks > 1 ? 'warning' : 'info',
    },
    {
      id: `${bundle.scenario.key}-knowledge`,
      label: 'Grounded sources',
      value: String(bundle.knowledgeSources.length),
      detail: 'Internal knowledge entries available to support the response or planning summary.',
      trend: 'rag-ready',
      tone: 'success',
    },
    {
      id: `${bundle.scenario.key}-artifacts`,
      label: 'Generated artifacts',
      value: String(bundle.artifacts.length),
      detail: 'Artifacts the team can reuse after the scenario is resolved.',
      trend: 'docs updated',
      tone: 'primary',
    },
    {
      id: `${bundle.scenario.key}-integrations`,
      label: 'Integration steps',
      value: String(simulatedIntegrationCount),
      detail:
        'Flow moments where the demo explicitly shows grounded retrieval or MCP-style interaction.',
      trend: 'seams visible',
      tone: 'info',
    },
  ]
}

function buildCheckpoints(tasks: DemoTask[]): DemoCheckpoint[] {
  return tasks.slice(0, 4).map((task) => ({
    id: task.id,
    label: task.title,
    description: task.description,
    owner: `${task.ownerName} · ${task.ownerTeam}`,
  }))
}

function buildIntegrationNotes(runSteps: DemoRunStep[]): DemoIntegrationNote[] {
  const notes = new Map<DemoIntegrationMode, DemoIntegrationNote>()

  for (const step of runSteps) {
    if (notes.has(step.integrationMode)) {
      continue
    }

    notes.set(step.integrationMode, {
      mode: step.integrationMode,
      label: getDemoIntegrationLabel(step.integrationMode),
      detail: getDemoIntegrationDetail(step.integrationMode),
    })
  }

  return [...notes.values()]
}

function buildWorkflowNodes(rawSteps: RunStepRow[], systems: DemoSystem[]): DemoWorkflowNode[] {
  const systemMap = new Map(systems.map((system) => [system.key, system.name]))

  return rawSteps.map((row) => ({
    id: row.stepKey,
    type: 'workflow',
    position: {
      x: row.positionX,
      y: row.positionY,
    },
    data: {
      label: row.label,
      owner: row.ownerLabel,
      system: parseStringArray(row.systemKeysJson)
        .map((key) => systemMap.get(key) ?? key)
        .join(' + '),
      phase: row.phase,
      detail: row.detail,
      status: row.status as DemoWorkflowNodeData['status'],
    },
  }))
}

function buildWorkflowEdges(rawSteps: RunStepRow[]): DemoWorkflowEdge[] {
  return rawSteps.slice(1).map((row, index) => {
    const previous = rawSteps[index]
    const isDashed =
      row.integrationMode === 'simulated-mcp' || row.integrationMode === 'simulated-rag'

    return {
      id: `${previous?.stepKey ?? 'start'}-${row.stepKey}`,
      source: previous?.stepKey ?? row.stepKey,
      target: row.stepKey,
      type: 'smoothstep',
      animated: true,
      label: getDemoIntegrationLabel(row.integrationMode as DemoIntegrationMode),
      style: isDashed
        ? {
            strokeDasharray: '6 6',
          }
        : undefined,
    }
  })
}

async function getScenarioBundle(scenarioKey: string): Promise<ScenarioBundle> {
  const db = await useDb()
  const [scenario] = await db
    .select()
    .from(schema.demoScenarios)
    .where(eq(schema.demoScenarios.key, scenarioKey))
    .limit(1)

  if (scenario === undefined) {
    throw createError({
      statusCode: 404,
      statusMessage: `Unknown demo scenario: ${scenarioKey}`,
    })
  }

  const [request] = await db
    .select()
    .from(schema.demoRequests)
    .where(eq(schema.demoRequests.scenarioId, scenario.id))
    .orderBy(asc(schema.demoRequests.createdAt))
    .limit(1)

  if (request === undefined) {
    throw createError({
      statusCode: 500,
      statusMessage: `Scenario ${scenarioKey} is missing a request seed row.`,
    })
  }

  const [systems, people, knowledgeSources, tasks, artifacts, runSteps] = await Promise.all([
    db
      .select()
      .from(schema.demoSystems)
      .where(eq(schema.demoSystems.scenarioId, scenario.id))
      .orderBy(asc(schema.demoSystems.displayOrder)),
    db
      .select()
      .from(schema.demoPeople)
      .where(eq(schema.demoPeople.scenarioId, scenario.id))
      .orderBy(asc(schema.demoPeople.displayOrder)),
    db
      .select()
      .from(schema.demoKnowledgeSources)
      .where(eq(schema.demoKnowledgeSources.scenarioId, scenario.id))
      .orderBy(asc(schema.demoKnowledgeSources.displayOrder)),
    db
      .select()
      .from(schema.demoTasks)
      .where(eq(schema.demoTasks.scenarioId, scenario.id))
      .orderBy(asc(schema.demoTasks.displayOrder)),
    db
      .select()
      .from(schema.demoArtifacts)
      .where(eq(schema.demoArtifacts.scenarioId, scenario.id))
      .orderBy(asc(schema.demoArtifacts.displayOrder)),
    db
      .select()
      .from(schema.demoRunSteps)
      .where(eq(schema.demoRunSteps.scenarioId, scenario.id))
      .orderBy(asc(schema.demoRunSteps.displayOrder)),
  ])

  return {
    artifacts,
    knowledgeSources,
    people,
    request,
    runSteps,
    scenario,
    systems,
    tasks,
  }
}

function rankKnowledgeSources(request: RequestRow, rows: KnowledgeRow[]): DemoKnowledgeSource[] {
  const requestText = `${request.message} ${request.topic}`.toLowerCase()
  const requestTokens = requestText.split(/[^a-z0-9]+/).filter((token) => token.length >= 4)

  const scored = rows.map((row) => {
    const haystack = `${row.title} ${row.summary} ${row.content} ${row.tagsJson}`.toLowerCase()
    const score = requestTokens.reduce(
      (total, token) => total + (haystack.includes(token) ? 1 : 0),
      0,
    )
    return {
      row,
      score,
    }
  })

  return scored
    .sort(
      (left, right) => right.score - left.score || left.row.displayOrder - right.row.displayOrder,
    )
    .map(({ row }) => toKnowledgeSource(request, row))
}

function buildRuntimePreview(scenarioKey: DemoScenarioKey): DemoRuntimePreview {
  const runtime = createScenarioAgentRuntime(scenarioKey)

  return {
    provider: getDemoAiProviderSummary(),
    router: runtime.rootAgent.name,
    specialists: runtime.specialists.map((agent) => agent.name),
    blueprints: runtime.blueprints,
  }
}

function buildScenarioDetail(bundle: ScenarioBundle): DemoScenarioDetail {
  const systems = bundle.systems.map(toSystem)
  const tasks = bundle.tasks.map(toTask)
  const artifacts = bundle.artifacts.map(toArtifact)
  const runSteps = bundle.runSteps.map(toRunStep)
  const knowledge = rankKnowledgeSources(bundle.request, bundle.knowledgeSources)
  const scenarioKey = bundle.scenario.key as DemoScenarioKey

  return {
    scenario: toScenarioSummary(bundle.scenario, bundle.request, bundle.tasks, bundle.artifacts),
    request: toRequest(bundle.request),
    metrics: buildScenarioMetrics(bundle),
    systems,
    knowledge,
    tasks,
    artifacts,
    contacts: bundle.people.map(toPerson),
    runSteps,
    checkpoints: buildCheckpoints(tasks),
    integrationNotes: buildIntegrationNotes(runSteps),
    workflowNodes: buildWorkflowNodes(bundle.runSteps, systems),
    workflowEdges: buildWorkflowEdges(bundle.runSteps),
    runtime: buildRuntimePreview(scenarioKey),
  }
}

function buildRuntimeResponse(bundle: ScenarioBundle): DemoRuntimeResponse {
  const scenarioKey = bundle.scenario.key as DemoScenarioKey

  return {
    scenarioKey,
    ...buildRuntimePreview(scenarioKey),
    runSteps: bundle.runSteps.map(toRunStep),
    artifacts: bundle.artifacts.map(toArtifact),
  }
}

export async function getDemoOverview(): Promise<DemoOverviewResponse> {
  const db = await useDb()
  const scenarios = await db
    .select()
    .from(schema.demoScenarios)
    .orderBy(asc(schema.demoScenarios.displayOrder))

  const scenarioSummaries = await Promise.all(
    scenarios.map(async (scenario) => {
      const [request] = await db
        .select()
        .from(schema.demoRequests)
        .where(eq(schema.demoRequests.scenarioId, scenario.id))
        .limit(1)

      const [tasks, artifacts] = await Promise.all([
        db.select().from(schema.demoTasks).where(eq(schema.demoTasks.scenarioId, scenario.id)),
        db
          .select()
          .from(schema.demoArtifacts)
          .where(eq(schema.demoArtifacts.scenarioId, scenario.id)),
      ])

      if (request === undefined) {
        throw new Error(`Scenario ${scenario.key} is missing a request row.`)
      }

      return toScenarioSummary(scenario, request, tasks, artifacts)
    }),
  )

  const [allTasks, allKnowledge, allArtifacts] = await Promise.all([
    db.select().from(schema.demoTasks),
    db.select().from(schema.demoKnowledgeSources),
    db.select().from(schema.demoArtifacts),
  ])

  const metrics: DemoMetric[] = [
    {
      id: 'scenario-count',
      label: 'Live demo scenarios',
      value: String(scenarioSummaries.length),
      detail: 'Two internal AgentCamp orga stories are ready to present from the same shell.',
      trend: 'scoped and seeded',
      tone: 'primary',
    },
    {
      id: 'task-count',
      label: 'Open internal tasks',
      value: String(allTasks.length),
      detail: 'Structured work items gathered from speaker support and planning coordination.',
      trend: 'task handling',
      tone: 'warning',
    },
    {
      id: 'knowledge-count',
      label: 'Grounded knowledge sources',
      value: String(allKnowledge.length),
      detail: 'Internal docs and notes available for local grounded retrieval in the demo.',
      trend: 'rag ready',
      tone: 'info',
    },
    {
      id: 'artifact-count',
      label: 'Reusable artifacts',
      value: String(allArtifacts.length),
      detail: 'Internal summaries, FAQ updates, agendas, and runbook notes generated by the flows.',
      trend: 'documentation loop',
      tone: 'success',
    },
  ]

  return {
    defaultScenarioKey: scenarioSummaries[0]?.key ?? DEFAULT_DEMO_SCENARIO_KEY,
    metrics,
    scenarios: scenarioSummaries,
  }
}

export async function getDemoScenarioDetail(scenarioKey: string): Promise<DemoScenarioDetail> {
  const bundle = await getScenarioBundle(scenarioKey)
  return buildScenarioDetail(bundle)
}

export async function getDemoKnowledge(scenarioKey: string): Promise<DemoKnowledgeResponse> {
  const bundle = await getScenarioBundle(scenarioKey)

  return {
    scenarioKey: bundle.scenario.key as DemoScenarioKey,
    requestSummary: bundle.request.extractedSummary,
    items: rankKnowledgeSources(bundle.request, bundle.knowledgeSources),
  }
}

export async function getDemoRuntime(scenarioKey: string): Promise<DemoRuntimeResponse> {
  const bundle = await getScenarioBundle(scenarioKey)
  return buildRuntimeResponse(bundle)
}
