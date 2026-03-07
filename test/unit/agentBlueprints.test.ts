import { describe, expect, it } from 'vitest'

import {
  createScenarioAgentRuntime,
  getScenarioAgentBlueprints,
} from '../../server/ai/agentBlueprints'

describe('agent runtime blueprints', () => {
  it('creates a router and specialist agents for speaker support', () => {
    const runtime = createScenarioAgentRuntime('speaker-support')

    expect(runtime.rootAgent.name).toBe('Speaker Support Router')
    expect(runtime.specialists).toHaveLength(3)
  })

  it('returns a blueprint view for the shell', () => {
    const blueprints = getScenarioAgentBlueprints('planning-status')
    const router = blueprints.find((blueprint) => blueprint.id === 'planning-intake')

    expect(blueprints).toHaveLength(5)
    expect(router).toMatchObject({
      handoffCount: 3,
      toolCount: 0,
    })
  })
})
