import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import process from 'node:process'

import { defineConfig, devices } from '@playwright/test'

function isNonEmptyString(value: string | undefined): value is string {
  return value !== undefined && value !== ''
}

function resolveSystemChromiumPath(): string {
  const fromEnv = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  if (isNonEmptyString(fromEnv) && existsSync(fromEnv)) {
    return fromEnv
  }

  const candidates = ['/run/current-system/sw/bin/chromium']
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate
    }
  }

  try {
    const fromPath = execSync('command -v chromium', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim()
    if (isNonEmptyString(fromPath) && existsSync(fromPath)) {
      return fromPath
    }
  } catch {}

  return ''
}

const chromiumPath = resolveSystemChromiumPath()
const isCI = isNonEmptyString(process.env.CI)

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    launchOptions: chromiumPath
      ? {
          executablePath: chromiumPath,
          args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-breakpad',
            '--disable-crash-reporter',
            '--disable-features=CrashReporting,Crashpad',
            '--disable-dev-shm-usage',
          ],
        }
      : undefined,
  },
  webServer: {
    command: 'HOST=127.0.0.1 PORT=3000 node .output/server/index.mjs',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: !isCI,
    timeout: 120000,
  },
})
