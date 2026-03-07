# AgentCamp Demo Implementation Plan

## Goal

Turn the current generic orchestration shell into a database-backed AgentCamp organizing copilot demo with two scenarios:

1. Speaker support copilot
2. Planning status copilot

The implementation should use the same libsql + Drizzle approach as `~/repos/web-starter`, but upgrade to the current Drizzle v1 beta line. RAG and MCP touchpoints should be simulated in a way that is easy to replace with real integrations later. AI provider calls should stay server-side and be ready for a future API-key-backed online provider.

## Constraints

- Keep Bun as the package manager.
- Keep the existing routed Nuxt UI shell and extend it instead of replacing it.
- Prefer Pinia Colada for app data fetching.
- Keep the first implementation deterministic and demo-safe.
- Make simulated RAG and simulated MCP steps explicit in the flow UI and runtime payloads.
- Preserve the ability to later plug in a real AI provider through server-only configuration.

## Dependencies To Add Or Upgrade

- Add `@libsql/client`
- Add `@pinia/colada`, `@pinia/colada-nuxt`, `@pinia/nuxt`, `pinia`
- Upgrade `drizzle-orm` to `1.0.0-beta.16-ea816b6`
- Add `drizzle-kit` at `1.0.0-beta.16-ea816b6`

## Database Strategy

Follow the `web-starter` runtime DB pattern:

- `server/db/index.ts` singleton client + database access
- `server/db/schema.ts` as the single schema barrel
- `drizzle.config.ts` for schema and migration output
- `scripts/run-db-migrations.mjs` for applying SQL migrations
- `scripts/run-db-seed.mjs` for idempotent demo bootstrap data
- `.env.example` values for `NUXT_DB_URL` and `NUXT_DB_ENCRYPTION_KEY`

Drizzle caveat:

- Reuse the starter's runtime access pattern, but generate fresh migrations in this repo because Drizzle v1 beta does not use the same migration layout as the stable starter setup.

## Database Tables

### Core

- `demo_scenarios`
  - scenario key, label, purpose, audience framing, default owner, status
- `demo_systems`
  - system key, name, category, trust boundary, access mode, summary, simulated integration type
- `demo_people`
  - speakers, organizers, contacts, owners

### Knowledge + Requests

- `demo_knowledge_sources`
  - title, source type, scenario key, tags, canonical path, summary, content
- `demo_requests`
  - inbound request text, channel, requester, scenario key, extracted category, topic, priority, missing info, current status
- `demo_tasks`
  - task title, scenario key, owner, priority, due label, status, task type, source request id

### Outputs + Traces

- `demo_artifacts`
  - artifact type, scenario key, title, summary, body, owner, source request id
- `demo_run_steps`
  - scenario key, step key, label, detail, step type, integration mode, status, touched system ids, order index

## Scenario Modeling

### Scenario 1: Speaker Support

Seed data should cover:

- speaker guidelines
- slide deadlines
- AV requirements
- talk title change policy
- relevant contacts
- one inbound speaker message
- one drafted internal task
- one internal summary artifact
- one FAQ artifact

Flow should demonstrate:

1. request understanding
2. grounded knowledge retrieval
3. internal task drafting/routing
4. documentation update

### Scenario 2: Planning Status Copilot

Seed data should cover:

- open organizer tasks
- missing speaker assets
- unresolved logistics
- sponsor requirements
- previous meeting notes
- one organizer planning request
- one planning summary artifact
- one meeting agenda artifact
- one follow-up/update artifact

Flow should demonstrate:

1. task aggregation
2. internal knowledge retrieval
3. summary generation
4. follow-up documentation

## Integration Seams

### Simulated RAG

- Backed by `demo_knowledge_sources`
- Server retrieval service returns matching knowledge items with provenance
- UI labels these steps as `Simulated RAG`

### Simulated MCP

- Server service returns mocked structured outputs for external tool-like interactions
- Examples: speaker docs lookup, planning docs sync, venue notes lookup
- UI labels these steps as `Simulated MCP`

### Future Real AI Provider

- Create a server-only AI provider interface
- Default implementation stays deterministic and local
- Runtime config keeps `openaiApiKey`
- Future live provider can plug into the same orchestration service without changing page contracts

## API Surface

- `GET /api/demo/overview`
  - scenario list, top metrics, system summary
- `GET /api/demo/scenarios/:id`
  - scenario detail for current route/query selection
- `GET /api/demo/runtime/:id`
  - runtime payload including steps, systems, artifacts, and provider mode
- `GET /api/demo/knowledge/:id`
  - scenario-specific grounded knowledge results and provenance for the currently selected request
- Keep `GET /api/health`

## Frontend Refactor

- Replace static `useDemoConsole()` data usage with Pinia Colada-backed queries
- Add scenario selection via route query, reusable across overview/workflows/systems/runs
- Update overview page to show both scenarios, current request, owners, and generated artifacts
- Update workflow page to show scenario-specific graph, steps, and simulated integration types
- Update systems page to show scenario-relevant systems and integration seams
- Update runs page to show detailed trace playback, generated summaries, and runtime payload access

Implementation note:

- Because scenario selection is route-query-driven, the main shell pages should stay dynamically SSR-rendered instead of being prerendered to a single static HTML variant.

## Testing

- Add DB-focused unit tests using `useInMemoryDb()` + migrations
- Add API contract tests for scenario overview and runtime payloads
- Update e2e tests to cover both scenarios and runtime payload visibility
- Keep build-backed Playwright smoke tests

## Verification Checklist

- [x] Plan reviewed and tightened once before implementation
- [x] DB runtime pattern copied and adapted from `web-starter`
- [x] Drizzle v1 beta packages installed together
- [x] Initial schema created
- [x] Initial migration generated and committed to repo
- [x] Seed script creates both scenarios idempotently
- [x] Pinia Colada added and wired into Nuxt
- [x] Overview API implemented
- [x] Scenario detail API implemented
- [x] Runtime API implemented
- [x] Speaker support scenario rendered in UI
- [x] Planning status scenario rendered in UI
- [x] Simulated RAG steps clearly labeled in the UI
- [x] Simulated MCP steps clearly labeled in the UI
- [x] Future live AI provider seam implemented server-side
- [x] Unit tests added or updated
- [x] E2E tests added or updated
- [x] `fmt`, `lint`, `typecheck`, `test:unit`, `test:e2e`, and `build` pass
- [x] Visual verification done with `playwright-cli -s`

## Implementation Order

1. Add the DB/tooling foundation
2. Create schema + migrations + seed data
3. Build server services and APIs
4. Refactor the frontend to query scenario data
5. Update tests
6. Verify everything and adjust the plan checklist as completed
