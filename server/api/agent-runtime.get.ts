import { readDemoScenarioKey } from '../../utils/demoScenario'
import { getDemoRuntime } from '../services/demoConsole'

export default defineEventHandler(async (event) => {
  const runtimeConfig = useRuntimeConfig()
  const query = getQuery(event)
  const runtime = await getDemoRuntime(readDemoScenarioKey(query.scenario))

  return {
    ...runtime,
    appName: runtimeConfig.public.appName,
    stage: runtimeConfig.public.appStage,
  }
})
