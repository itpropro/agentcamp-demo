import { run } from '@openai/agents'
import { asc, eq } from 'drizzle-orm'
import { createEventStream, readBody } from 'h3'

import type {
  DemoIntegrationMode,
  DemoRunSSEEvent,
  DemoRunStep,
  DemoStepStatus,
} from '../../../types/demo'
import {
  createScenarioAgentRuntime,
  type ScenarioAgentDefinition,
} from '../../ai/agentBlueprints'
import { useDb } from '../../db'
import { schema } from '../../db'

function parseStringArray(value: string): string[] {
  const parsed: unknown = JSON.parse(value)
  return Array.isArray(parsed)
    ? parsed.filter((e): e is string => typeof e === 'string')
    : []
}

async function pushEvent(
  stream: ReturnType<typeof createEventStream>,
  payload: DemoRunSSEEvent,
): Promise<void> {
  await stream.push({
    event: payload.event,
    data: JSON.stringify(payload),
  })
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function mapItemTypeToStepType(
  itemType: string,
  eventName?: string,
): string {
  if (eventName === 'handoff_requested' || eventName === 'handoff_occurred')
    return 'request'
  if (itemType === 'tool_call_item') return 'mcp'
  if (itemType === 'tool_call_output_item') return 'knowledge'
  if (itemType === 'message_output_item') return 'draft'
  if (itemType === 'reasoning_item') return 'knowledge'
  return 'task'
}

function mapItemTypeToPhase(itemType: string, eventName?: string): string {
  if (eventName === 'handoff_requested' || eventName === 'handoff_occurred')
    return 'Handoff'
  if (itemType === 'tool_call_item') return 'Integrate'
  if (itemType === 'tool_call_output_item') return 'Ground'
  if (itemType === 'message_output_item') return 'Draft'
  if (itemType === 'reasoning_item') return 'Ground'
  return 'Task'
}

function mapItemTypeToIntegration(
  itemType: string,
  eventName?: string,
): DemoIntegrationMode {
  if (eventName === 'handoff_requested' || eventName === 'handoff_occurred')
    return 'simulated-ai'
  if (itemType === 'tool_call_item') return 'simulated-mcp'
  if (itemType === 'tool_call_output_item') return 'simulated-rag'
  return 'live-ready-ai'
}

function stepFromDefinition(
  def: ScenarioAgentDefinition,
  index: number,
  status: DemoStepStatus,
): DemoRunStep {
  const integrationMode: DemoIntegrationMode =
    def.tools.length > 0
      ? (def.tools[0]!.integrationMode as DemoIntegrationMode)
      : 'simulated-ai'

  return {
    id: `live-${def.id}-${Date.now()}`,
    stepKey: def.id,
    label: `${def.name} processing`,
    phase: def.role.split(' ').pop() ?? 'Agent',
    ownerLabel: def.name,
    detail: def.summary,
    stepType: mapItemTypeToStepType('', def.handoffs.length > 0 ? 'handoff_occurred' : ''),
    integrationMode,
    status,
    systemKeys: def.tools.map((t) => t.system),
    outputLabel: def.summary.slice(0, 60),
  }
}

async function runSimulated(
  stream: ReturnType<typeof createEventStream>,
  scenarioKey: string,
): Promise<void> {
  const db = await useDb()
  const [scenario] = await db
    .select()
    .from(schema.demoScenarios)
    .where(eq(schema.demoScenarios.key, scenarioKey))
    .limit(1)

  if (!scenario) {
    await pushEvent(stream, { event: 'error', message: `Unknown scenario: ${scenarioKey}` })
    return
  }

  const rows = await db
    .select()
    .from(schema.demoRunSteps)
    .where(eq(schema.demoRunSteps.scenarioId, scenario.id))
    .orderBy(asc(schema.demoRunSteps.displayOrder))

  for (const row of rows) {
    const step: DemoRunStep = {
      id: row.id,
      stepKey: row.stepKey,
      label: row.label,
      phase: row.phase,
      ownerLabel: row.ownerLabel,
      detail: row.detail,
      stepType: row.stepType,
      integrationMode: row.integrationMode as DemoIntegrationMode,
      status: row.status as DemoStepStatus,
      systemKeys: parseStringArray(row.systemKeysJson),
      outputLabel: row.outputLabel,
    }

    await pushEvent(stream, { event: 'agent', agentName: step.ownerLabel })
    await delay(400)
    await pushEvent(stream, { event: 'step', step })
    await delay(1200)
  }

  await pushEvent(stream, { event: 'done', finalOutput: 'Simulated run complete.' })
}

async function runLive(
  stream: ReturnType<typeof createEventStream>,
  scenarioKey: string,
  message: string,
): Promise<void> {
  const config = useRuntimeConfig()
  const model = config.aiModel || 'gpt-5-mini'

  const { rootAgent, definitionMap } = createScenarioAgentRuntime(scenarioKey, model)

  let stepIndex = 0
  const seenAgents = new Set<string>()

  try {
    const result = await run(rootAgent, message, { stream: true })

    for await (const event of result) {
      if (event.type === 'agent_updated_stream_event') {
        const agentName = event.agent.name
        await pushEvent(stream, { event: 'agent', agentName })

        if (!seenAgents.has(agentName)) {
          seenAgents.add(agentName)
          const def = [...definitionMap.values()].find((d) => d.name === agentName)
          if (def) {
            const step = stepFromDefinition(def, stepIndex++, 'active')
            await pushEvent(stream, { event: 'step', step })
          }
        }
        continue
      }

      if (event.type === 'run_item_stream_event') {
        const agentName =
          'agent' in event.item ? event.item.agent?.name ?? 'Unknown' : 'Unknown'

        const step: DemoRunStep = {
          id: `live-${stepIndex}-${Date.now()}`,
          stepKey: `live-step-${stepIndex}`,
          label: `${agentName}: ${event.name.replaceAll('_', ' ')}`,
          phase: mapItemTypeToPhase(event.item.type, event.name),
          ownerLabel: agentName,
          detail: event.name.replaceAll('_', ' '),
          stepType: mapItemTypeToStepType(event.item.type, event.name),
          integrationMode: mapItemTypeToIntegration(event.item.type, event.name),
          status: 'complete' as DemoStepStatus,
          systemKeys: [],
          outputLabel: event.name.replaceAll('_', ' '),
        }
        stepIndex++
        await pushEvent(stream, { event: 'step', step })
        continue
      }
    }

    await result.completed
    const finalOutput =
      typeof result.finalOutput === 'string'
        ? result.finalOutput
        : 'Agent run complete.'
    await pushEvent(stream, { event: 'done', finalOutput })
  }
  catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error during agent run.'
    await pushEvent(stream, { event: 'error', message })
  }
}

export default defineEventHandler(async (event) => {
  const body = await readBody<{ scenarioKey?: string; message?: string }>(event)
  const scenarioKey = body?.scenarioKey
  const message = body?.message

  if (!scenarioKey) {
    throw createError({ statusCode: 400, statusMessage: 'scenarioKey is required.' })
  }

  const stream = createEventStream(event)

  const config = useRuntimeConfig()
  const isLive =
    config.aiProviderMode === 'live' && config.openaiApiKey.trim() !== ''

  const runPromise = isLive
    ? runLive(stream, scenarioKey, message ?? 'Process this scenario.')
    : runSimulated(stream, scenarioKey)

  runPromise
    .catch(async (err) => {
      const msg = err instanceof Error ? err.message : 'Stream error.'
      await pushEvent(stream, { event: 'error', message: msg }).catch(() => {})
    })
    .finally(async () => {
      await delay(100)
      await stream.close()
    })

  stream.onClosed(() => {})

  return stream.send()
})
