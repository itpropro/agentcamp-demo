import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

import type { Client, Config } from '@libsql/client'
import { createClient } from '@libsql/client'
import type { LibSQLDatabase } from 'drizzle-orm/libsql'
import { drizzle } from 'drizzle-orm/libsql'

import * as schema from './schema'

type Database = LibSQLDatabase<typeof schema>

let clientInstance: Client | null = null
let dbInstance: Database | null = null

async function applyPragmas(client: Client): Promise<void> {
  await client.execute('PRAGMA journal_mode = WAL;')
  await client.execute('PRAGMA busy_timeout = 5000;')
  await client.execute('PRAGMA synchronous = NORMAL;')
  await client.execute('PRAGMA cache_size = 10000;')
  await client.execute('PRAGMA foreign_keys = ON;')
}

function ensureSqliteDirectory(url: string): void {
  if (!url.startsWith('file:') || url === 'file::memory:') {
    return
  }

  const filePath = url.slice('file:'.length)
  if (filePath === '' || filePath === ':memory:') {
    return
  }

  const normalizedPath = filePath.startsWith('//') ? filePath.slice(2) : filePath
  const resolvedPath = resolve(normalizedPath)
  mkdirSync(dirname(resolvedPath), { recursive: true })
}

async function createDatabase(config: Config): Promise<{ client: Client; db: Database }> {
  ensureSqliteDirectory(config.url)

  const client = createClient(config)
  await applyPragmas(client)

  return {
    client,
    db: drizzle({ client, schema }),
  }
}

function getClientConfig(): Config {
  const runtimeConfig = useRuntimeConfig()
  const config: Config = {
    url: runtimeConfig.db.url || 'file:./data/app.db',
  }

  const encryptionKey = runtimeConfig.db.encryptionKey.trim()
  if (encryptionKey !== '') {
    config.encryptionKey = encryptionKey
  }

  return config
}

export async function useDb(): Promise<Database> {
  if (dbInstance !== null) {
    return dbInstance
  }

  const initialized = await createDatabase(getClientConfig())
  clientInstance = initialized.client
  dbInstance = initialized.db

  return dbInstance
}

export async function useDbClient(): Promise<Client> {
  if (clientInstance === null) {
    await useDb()
  }

  if (clientInstance === null) {
    throw new Error('Database client initialization failed.')
  }

  return clientInstance
}

export function resetDb(): void {
  if (clientInstance !== null) {
    clientInstance.close()
  }

  clientInstance = null
  dbInstance = null
}

export async function useInMemoryDb(): Promise<Database> {
  resetDb()
  const initialized = await createDatabase({ url: 'file::memory:' })

  clientInstance = initialized.client
  dbInstance = initialized.db

  return dbInstance
}

export { schema }
