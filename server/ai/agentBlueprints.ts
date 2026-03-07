import { Agent, tool } from '@openai/agents'
import { z } from 'zod'

import type { DemoAgentBlueprint, DemoAgentTool } from '../../types/demo'

const toolRequestSchema = z.object({
  requestId: z.string().optional(),
})

interface ScenarioAgentDefinition {
  id: string
  name: string
  role: string
  summary: string
  instructions: string
  status: 'live' | 'guarded'
  tools: DemoAgentTool[]
  handoffs: string[]
}

type ScenarioBlueprintMap = Record<string, ScenarioAgentDefinition[]>

const scenarioBlueprints: ScenarioBlueprintMap = {
  'planning-status': [
    {
      id: 'planning-intake',
      name: 'Planning Intake',
      role: 'Entry agent',
      summary:
        'Turns the organizer ask into a planning request with explicit outputs and risk focus.',
      instructions:
        'Understand planning asks, preserve missing items, and hand off to the right grounding and synthesis specialists.',
      status: 'live',
      tools: [],
      handoffs: ['planning-grounder', 'task-aggregator', 'planning-docs'],
    },
    {
      id: 'planning-grounder',
      name: 'Planning Grounder',
      role: 'Knowledge agent',
      summary:
        'Grounds planning status using runbooks, venue notes, sponsor requirements, and meeting memory.',
      instructions:
        'Retrieve the most relevant planning knowledge and keep the answer anchored to internal AgentCamp context.',
      status: 'guarded',
      tools: [
        {
          name: 'planning_runbook_search',
          description: 'Search internal planning runbooks and meeting prep guidance.',
          system: 'Planning Runbook',
          integrationMode: 'simulated-rag',
        },
        {
          name: 'venue_notes_search',
          description: 'Ground logistics updates against current venue notes.',
          system: 'Venue Notes',
          integrationMode: 'simulated-rag',
        },
      ],
      handoffs: ['planning-synthesizer'],
    },
    {
      id: 'task-aggregator',
      name: 'Task Aggregator',
      role: 'Operations agent',
      summary: 'Collects open planning work from speaker assets, sponsors, and logistics trackers.',
      instructions:
        'Group scattered planning issues into owner-linked work items with clear risk visibility.',
      status: 'guarded',
      tools: [
        {
          name: 'speaker_asset_sync',
          description: 'Simulated MCP sync for speaker asset completeness and missing bios.',
          system: 'Speaker Asset Tracker MCP',
          integrationMode: 'simulated-mcp',
        },
        {
          name: 'meeting_archive_lookup',
          description: 'Load unresolved issues from previous planning notes.',
          system: 'Meeting Archive MCP',
          integrationMode: 'simulated-mcp',
        },
      ],
      handoffs: ['planning-synthesizer'],
    },
    {
      id: 'planning-synthesizer',
      name: 'Planning Synthesizer',
      role: 'Summary agent',
      summary: 'Turns grounded planning context into a concise status summary and meeting agenda.',
      instructions:
        'Draft a clean planning status, separate risks from routine updates, and prepare follow-up actions.',
      status: 'live',
      tools: [],
      handoffs: ['planning-docs'],
    },
    {
      id: 'planning-docs',
      name: 'Planning Docs Curator',
      role: 'Documentation agent',
      summary: 'Publishes meeting agenda, status summary, and refreshed runbook guidance.',
      instructions: 'Write durable internal artifacts after the planning synthesis is complete.',
      status: 'guarded',
      tools: [
        {
          name: 'planning_docs_writeback',
          description: 'Persist the final planning summary and runbook updates.',
          system: 'Meeting Archive MCP',
          integrationMode: 'app-db',
        },
      ],
      handoffs: [],
    },
  ],
  'speaker-support': [
    {
      id: 'speaker-intake',
      name: 'Speaker Support Router',
      role: 'Entry agent',
      summary: 'Reads the speaker message, structures the request, and wakes the next specialists.',
      instructions:
        'Understand the speaker ask, preserve any missing info, and keep the response path explainable for the organizing team.',
      status: 'live',
      tools: [],
      handoffs: ['speaker-grounder', 'speaker-ops-router', 'speaker-docs'],
    },
    {
      id: 'speaker-grounder',
      name: 'Speaker Knowledge Grounder',
      role: 'Knowledge agent',
      summary: 'Finds the exact deadline, AV rules, and title-change policy needed for the reply.',
      instructions:
        'Ground all speaker-facing guidance in internal AgentCamp knowledge so the answer stays trustworthy.',
      status: 'guarded',
      tools: [
        {
          name: 'speaker_handbook_search',
          description: 'Ground the answer in the current speaker handbook and deadline notes.',
          system: 'Speaker Handbook',
          integrationMode: 'simulated-rag',
        },
        {
          name: 'av_notes_search',
          description: 'Look up room setup and AV fallback requirements.',
          system: 'AV Desk Notes',
          integrationMode: 'simulated-rag',
        },
      ],
      handoffs: ['speaker-ops-router'],
    },
    {
      id: 'speaker-ops-router',
      name: 'Speaker Ops Router',
      role: 'Operations agent',
      summary:
        'Routes the task to the program lead and speaker ops while checking session metadata.',
      instructions:
        'Create or route the right internal tasks, and keep the session metadata path ready for a later real integration.',
      status: 'guarded',
      tools: [
        {
          name: 'session_catalog_lookup',
          description:
            'Simulated MCP lookup for current session IDs, room assignment, and title change impact.',
          system: 'Session Catalog MCP',
          integrationMode: 'simulated-mcp',
        },
      ],
      handoffs: ['speaker-docs'],
    },
    {
      id: 'speaker-docs',
      name: 'Speaker Docs Curator',
      role: 'Documentation agent',
      summary: 'Creates the internal summary, speaker note update, and reusable FAQ entry.',
      instructions: 'Turn the resolved speaker issue into reusable internal documentation.',
      status: 'guarded',
      tools: [
        {
          name: 'speaker_faq_writeback',
          description: 'Persist the speaker support summary and FAQ follow-up.',
          system: 'Speaker FAQ Workspace',
          integrationMode: 'app-db',
        },
      ],
      handoffs: [],
    },
  ],
}

function buildToolResponse(name: string, system: string, requestId: string | undefined): string {
  const suffix =
    requestId === undefined ? 'for the active demo request' : `for request ${requestId}`
  return `Simulated tool ${name} touched ${system} ${suffix}.`
}

function createDemoTool(toolDefinition: DemoAgentTool): ReturnType<typeof tool> {
  return tool({
    name: toolDefinition.name,
    description: `${toolDefinition.description} Integration mode: ${toolDefinition.integrationMode}.`,
    parameters: toolRequestSchema,
    execute: ({ requestId }) =>
      buildToolResponse(toolDefinition.name, toolDefinition.system, requestId),
  })
}

function assertScenarioDefinitions(scenarioKey: string): ScenarioAgentDefinition[] {
  const definitions = scenarioBlueprints[scenarioKey]
  if (definitions === undefined) {
    throw new Error(`Unknown scenario blueprint set: ${scenarioKey}`)
  }

  return definitions
}

export function getScenarioAgentBlueprints(scenarioKey: string): DemoAgentBlueprint[] {
  return assertScenarioDefinitions(scenarioKey).map((definition) => ({
    id: definition.id,
    name: definition.name,
    role: definition.role,
    summary: definition.summary,
    status: definition.status,
    toolCount: definition.tools.length,
    handoffCount: definition.handoffs.length,
    systems: [...new Set(definition.tools.map((entry) => entry.system))],
  }))
}

export function createScenarioAgentRuntime(scenarioKey: string): {
  blueprints: DemoAgentBlueprint[]
  rootAgent: Agent
  specialists: Agent[]
} {
  const definitions = assertScenarioDefinitions(scenarioKey)
  const [rootDefinition, ...specialistDefinitions] = definitions

  if (rootDefinition === undefined) {
    throw new Error(`Scenario ${scenarioKey} has no root agent definition.`)
  }

  const specialists = specialistDefinitions.map((definition) => {
    return new Agent({
      name: definition.name,
      instructions: definition.instructions,
      tools: definition.tools.map(createDemoTool),
    })
  })

  const specialistsById = new Map(
    specialistDefinitions.map((definition, index) => [definition.id, specialists[index]]),
  )

  const rootAgent = Agent.create({
    name: rootDefinition.name,
    instructions: rootDefinition.instructions,
    handoffs: rootDefinition.handoffs.map((handoffId) => {
      const specialist = specialistsById.get(handoffId)
      if (specialist === undefined) {
        throw new Error(`Scenario ${scenarioKey} is missing handoff target ${handoffId}.`)
      }

      return specialist
    }),
  })

  return {
    blueprints: getScenarioAgentBlueprints(scenarioKey),
    rootAgent,
    specialists,
  }
}
