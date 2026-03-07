import { expect, test } from '@playwright/test'

const routes = [
  {
    heading: 'One stage-ready surface for agents, systems, and approvals.',
    path: '/',
    title: /Overview/,
  },
  {
    heading: 'Visualize who hands off to whom and where humans stay in control.',
    path: '/workflows?scenario=planning-status',
    title: /Workflows/,
  },
  {
    heading: 'Visualize who hands off to whom and where humans stay in control.',
    path: '/workflows',
    title: /Workflows/,
  },
  {
    heading: 'Show the systems behind the agents instead of hiding them.',
    path: '/systems',
    title: /Systems/,
  },
  {
    heading: 'Replay a run like an operator, not like a chatbot transcript.',
    path: '/runs',
    title: /Runs/,
  },
] as const

for (const route of routes) {
  test(`loads ${route.path}`, async ({ page }) => {
    const consoleErrors: string[] = []
    const pageErrors: string[] = []

    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text())
      }
    })

    page.on('pageerror', (error) => {
      pageErrors.push(error.message)
    })

    await page.goto(route.path)
    await page.waitForLoadState('networkidle')

    await expect(page).toHaveTitle(route.title)
    await expect(page.getByRole('heading', { name: route.heading })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'AgentCamp', level: 1 })).toBeVisible()

    if (route.path.startsWith('/workflows')) {
      await expect(page.locator('.vue-flow')).toBeVisible()
    }

    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })
}

test('agent runtime api returns the expected shell payload', async ({ request }) => {
  const response = await request.get('/api/agent-runtime')

  expect(response.ok()).toBe(true)

  const payload: unknown = await response.json()
  expect(payload).toMatchObject({
    appName: 'AgentCamp Demo Console',
    router: 'Speaker Support Router',
    scenarioKey: 'speaker-support',
    stage: 'Rehearsal',
  })

  expect(payload).toHaveProperty('specialists')
  expect(payload).toHaveProperty('blueprints')
})

test('agent runtime api supports scenario selection', async ({ request }) => {
  const response = await request.get('/api/agent-runtime?scenario=planning-status')

  expect(response.ok()).toBe(true)

  const payload: unknown = await response.json()
  expect(payload).toMatchObject({
    router: 'Planning Intake',
    scenarioKey: 'planning-status',
  })
})

test('scenario api returns both demo scenarios', async ({ request }) => {
  const response = await request.get('/api/demo/overview')

  expect(response.ok()).toBe(true)

  const payload = await response.json()
  expect(payload.defaultScenarioKey).toBe('speaker-support')
  expect(payload.scenarios.map((scenario: { key: string }) => scenario.key)).toEqual([
    'speaker-support',
    'planning-status',
  ])
})
