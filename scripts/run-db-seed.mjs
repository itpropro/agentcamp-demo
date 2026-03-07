import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import process from 'node:process'

import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'

import * as schema from '../server/db/schema.ts'
import { bootstrapDemoData } from '../server/db/seed.ts'

const dbUrl = process.env.NUXT_DB_URL ?? 'file:./data/app.db'
const encryptionKey = process.env.NUXT_DB_ENCRYPTION_KEY ?? ''

async function ensureSqliteDirectory(url) {
  if (!url.startsWith('file:') || url === 'file::memory:') {
    return
  }

  const filePath = url.slice('file:'.length)
  if (filePath === '' || filePath === ':memory:') {
    return
  }

  const normalizedPath = filePath.startsWith('//') ? filePath.slice(2) : filePath
  await mkdir(dirname(resolve(normalizedPath)), { recursive: true })
}

async function runSeed() {
  await ensureSqliteDirectory(dbUrl)

  const clientConfig =
    encryptionKey === ''
      ? { url: dbUrl }
      : {
          url: dbUrl,
          encryptionKey,
        }

  const client = createClient(clientConfig)

  try {
    const db = drizzle({ client, schema })
    await bootstrapDemoData(db)
    console.log('[db-seed] Demo scenarios seeded.')
  } finally {
    client.close()
  }
}

function handleSeedError(error) {
  console.error('[db-seed] Seed failed. Ensure migrations were applied first.')
  console.error(error)
  process.exit(1)
}

runSeed().catch(handleSeedError)
