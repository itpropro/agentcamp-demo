import { getRouterParam } from 'h3'

import { getDemoScenarioDetail } from '../../../services/demoConsole'

export default defineEventHandler(async (event) => {
  const scenarioKey = getRouterParam(event, 'id')
  if (scenarioKey === undefined || scenarioKey === '') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Scenario id is required.',
    })
  }

  return getDemoScenarioDetail(scenarioKey)
})
