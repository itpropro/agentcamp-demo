import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { beforeAll, describe, expect, it } from 'vitest'

import { useDbClient, useInMemoryDb } from '../../server/db'
import { bootstrapDemoData } from '../../server/db/seed'
import { getDemoOverview, getDemoScenarioDetail } from '../../server/services/demoConsole'
import { shellSections } from '../../utils/shellSections'

beforeAll(async () => {
  const db = await useInMemoryDb()
  const client = await useDbClient()
  const migrationSql = readFileSync(
    resolve(
      '/home/janhenrik/repos/agentcamp-demo/server/db/migrations/20260307035834_cultured_riptide/migration.sql',
    ),
    'utf8',
  )

  for (const statement of migrationSql.split('--> statement-breakpoint')) {
    const sql = statement.trim()
    if (sql !== '') {
      await client.execute(sql)
    }
  }

  await bootstrapDemoData(db)
})

describe('demo console data', () => {
  it('defines the primary shell routes', () => {
    expect(shellSections.map((section) => section.to)).toEqual([
      '/',
      '/workflows',
      '/systems',
      '/runs',
    ])
  })

  it('keeps workflow nodes and edges aligned', async () => {
    const detail = await getDemoScenarioDetail('speaker-support')
    const nodeIds = new Set(detail.workflowNodes.map((node) => node.id))

    expect(detail.workflowNodes.length).toBeGreaterThanOrEqual(4)
    expect(detail.workflowEdges).not.toHaveLength(0)
    for (const edge of detail.workflowEdges) {
      expect(nodeIds.has(edge.source)).toBe(true)
      expect(nodeIds.has(edge.target)).toBe(true)
    }
  })

  it('exposes scenario overview and operational data', async () => {
    const overview = await getDemoOverview()
    const detail = await getDemoScenarioDetail('planning-status')

    expect(overview.metrics).toHaveLength(4)
    expect(overview.scenarios).toHaveLength(2)
    expect(detail.systems.length).toBeGreaterThanOrEqual(3)
    expect(detail.runtime.blueprints.length).toBeGreaterThan(0)
    expect(detail.runSteps.some((step) => step.integrationMode === 'simulated-mcp')).toBe(true)
  })
})
