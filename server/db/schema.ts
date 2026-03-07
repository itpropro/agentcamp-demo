import { sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

import { generateUuidV7 } from '../utils/uuidv7'

export const demoScenarios = sqliteTable(
  'demo_scenarios',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => generateUuidV7()),
    key: text('key').notNull(),
    label: text('label').notNull(),
    shortLabel: text('short_label').notNull(),
    icon: text('icon').notNull(),
    eyebrow: text('eyebrow').notNull(),
    headline: text('headline').notNull(),
    description: text('description').notNull(),
    requestLabel: text('request_label').notNull(),
    ownerTeam: text('owner_team').notNull(),
    status: text('status').notNull().default('active'),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: integer('created_at')
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [uniqueIndex('demo_scenarios_key_idx').on(table.key)],
)

export const demoSystems = sqliteTable(
  'demo_systems',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => generateUuidV7()),
    scenarioId: text('scenario_id')
      .notNull()
      .references(() => demoScenarios.id, { onDelete: 'cascade' }),
    key: text('key').notNull(),
    name: text('name').notNull(),
    category: text('category').notNull(),
    summary: text('summary').notNull(),
    status: text('status').notNull(),
    trustBoundary: text('trust_boundary').notNull(),
    accessMode: text('access_mode').notNull(),
    integrationMode: text('integration_mode').notNull(),
    capabilitiesJson: text('capabilities_json').notNull().default('[]'),
    latencyMs: integer('latency_ms').notNull().default(0),
    queueDepth: integer('queue_depth').notNull().default(0),
    load: integer('load').notNull().default(0),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [
    index('demo_systems_scenario_idx').on(table.scenarioId),
    uniqueIndex('demo_systems_scenario_key_idx').on(table.scenarioId, table.key),
  ],
)

export const demoPeople = sqliteTable(
  'demo_people',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => generateUuidV7()),
    scenarioId: text('scenario_id')
      .notNull()
      .references(() => demoScenarios.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    role: text('role').notNull(),
    team: text('team').notNull().default(''),
    email: text('email').notNull().default(''),
    kind: text('kind').notNull(),
    note: text('note').notNull().default(''),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [index('demo_people_scenario_idx').on(table.scenarioId)],
)

export const demoKnowledgeSources = sqliteTable(
  'demo_knowledge_sources',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => generateUuidV7()),
    scenarioId: text('scenario_id')
      .notNull()
      .references(() => demoScenarios.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    sourceType: text('source_type').notNull(),
    canonicalPath: text('canonical_path').notNull(),
    summary: text('summary').notNull(),
    content: text('content').notNull(),
    tagsJson: text('tags_json').notNull().default('[]'),
    integrationMode: text('integration_mode').notNull().default('simulated-rag'),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [index('demo_knowledge_sources_scenario_idx').on(table.scenarioId)],
)

export const demoRequests = sqliteTable(
  'demo_requests',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => generateUuidV7()),
    scenarioId: text('scenario_id')
      .notNull()
      .references(() => demoScenarios.id, { onDelete: 'cascade' }),
    requesterName: text('requester_name').notNull(),
    requesterRole: text('requester_role').notNull(),
    channel: text('channel').notNull(),
    message: text('message').notNull(),
    category: text('category').notNull(),
    topic: text('topic').notNull(),
    priority: text('priority').notNull(),
    ownerTeam: text('owner_team').notNull(),
    missingInfoJson: text('missing_info_json').notNull().default('[]'),
    status: text('status').notNull().default('open'),
    extractedSummary: text('extracted_summary').notNull(),
    createdAt: integer('created_at')
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [index('demo_requests_scenario_idx').on(table.scenarioId)],
)

export const demoTasks = sqliteTable(
  'demo_tasks',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => generateUuidV7()),
    scenarioId: text('scenario_id')
      .notNull()
      .references(() => demoScenarios.id, { onDelete: 'cascade' }),
    sourceRequestId: text('source_request_id').references(() => demoRequests.id, {
      onDelete: 'set null',
    }),
    title: text('title').notNull(),
    description: text('description').notNull(),
    ownerName: text('owner_name').notNull(),
    ownerTeam: text('owner_team').notNull(),
    priority: text('priority').notNull(),
    status: text('status').notNull(),
    dueLabel: text('due_label').notNull().default(''),
    taskType: text('task_type').notNull(),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [index('demo_tasks_scenario_idx').on(table.scenarioId)],
)

export const demoArtifacts = sqliteTable(
  'demo_artifacts',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => generateUuidV7()),
    scenarioId: text('scenario_id')
      .notNull()
      .references(() => demoScenarios.id, { onDelete: 'cascade' }),
    sourceRequestId: text('source_request_id').references(() => demoRequests.id, {
      onDelete: 'set null',
    }),
    artifactType: text('artifact_type').notNull(),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    body: text('body').notNull(),
    ownerName: text('owner_name').notNull(),
    ownerTeam: text('owner_team').notNull(),
    status: text('status').notNull().default('published'),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [index('demo_artifacts_scenario_idx').on(table.scenarioId)],
)

export const demoRunSteps = sqliteTable(
  'demo_run_steps',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => generateUuidV7()),
    scenarioId: text('scenario_id')
      .notNull()
      .references(() => demoScenarios.id, { onDelete: 'cascade' }),
    stepKey: text('step_key').notNull(),
    label: text('label').notNull(),
    phase: text('phase').notNull(),
    ownerLabel: text('owner_label').notNull(),
    detail: text('detail').notNull(),
    stepType: text('step_type').notNull(),
    integrationMode: text('integration_mode').notNull(),
    status: text('status').notNull(),
    systemKeysJson: text('system_keys_json').notNull().default('[]'),
    outputLabel: text('output_label').notNull().default(''),
    positionX: integer('position_x').notNull().default(0),
    positionY: integer('position_y').notNull().default(0),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [
    index('demo_run_steps_scenario_idx').on(table.scenarioId),
    uniqueIndex('demo_run_steps_scenario_key_idx').on(table.scenarioId, table.stepKey),
  ],
)
