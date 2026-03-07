import { getDemoOverview } from '../../services/demoConsole'

export default defineEventHandler(async () => {
  return getDemoOverview()
})
