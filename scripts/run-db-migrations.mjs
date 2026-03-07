import { mkdir } from 'node:fs/promises'
import { readdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import process from 'node:process'

import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'

const dbUrl = process.env.NUXT_DB_URL ?? 'file:./data/app.db'
const migrationsFolder = process.env.NUXT_DB_MIGRATIONS_FOLDER ?? '/app/migrations'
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

async function listMigrationFiles(folder) {
  const entries = await readdir(folder, { withFileTypes: true })
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = resolve(folder, entry.name)
      if (entry.isDirectory()) {
        return listMigrationFiles(entryPath)
      }

      if (entry.isFile() && entry.name.endsWith('.sql')) {
        return [entryPath]
      }

      return []
    }),
  )

  return files.flat().sort((left, right) => left.localeCompare(right))
}

async function assertMigrationsExist(folder) {
  const migrationFiles = await listMigrationFiles(folder)

  if (migrationFiles.length === 0) {
    throw new Error(`No SQL migration files found in "${folder}".`)
  }

  return migrationFiles
}

async function runMigrations() {
  const migrationFiles = await assertMigrationsExist(migrationsFolder)
  await ensureSqliteDirectory(dbUrl)

  const config =
    encryptionKey === ''
      ? { url: dbUrl }
      : {
          url: dbUrl,
          encryptionKey,
        }

  const client = createClient(config)

  try {
    console.log(`[db-migrate] Running ${migrationFiles.length} migrations from ${migrationsFolder}`)

    const db = drizzle({ client })
    await migrate(db, { migrationsFolder })

    console.log('[db-migrate] Migration completed successfully.')
  } finally {
    client.close()
  }
}

function handleMigrationError(error) {
  console.error('[db-migrate] Migration failed.')
  console.error(error)
  process.exit(1)
}

runMigrations().catch(handleMigrationError)
