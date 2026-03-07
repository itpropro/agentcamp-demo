import { getRouterParam } from 'h3'

import { getDemoKnowledge } from '../../../services/demoConsole'

export default defineEventHandler(async (event) => {
  const scenarioKey = getRouterParam(event, 'id')
  if (scenarioKey === undefined || scenarioKey === '') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Scenario id is required.',
    })
  }

  return getDemoKnowledge(scenarioKey)
})
