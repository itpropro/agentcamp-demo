# AgentCamp Demo Console

Nuxt 4 + Nuxt UI application shell for demoing how AI agents interact with specific systems and move through explicit operational processes.

## Stack

- Nuxt 4
- Nuxt UI + Tailwind CSS
- Bun as package manager
- Vite 8 beta pinned through `overrides`
- Vue Flow for orchestration maps
- OpenAI Agents SDK wired on the server
- Vitest, Playwright, oxlint, oxfmt, commitlint, lefthook

## Setup

```bash
bun install
```

Optional environment:

```bash
cp .env.example .env
```

Set `NUXT_OPENAI_API_KEY` when you want the server runtime to know a real key is available. The initial shell works without it.

## Scripts

```bash
bun run dev
bun run lint
bun run fmt:check
bun run typecheck
bun run test:unit
bun run test:e2e
bun run build
```

## Routes

- `/` overview for the talk framing
- `/workflows` orchestration map with Vue Flow
- `/systems` named system adapters and guardrails
- `/runs` trace playback and runtime links
- `/api/agent-runtime` typed runtime snapshot powered by the OpenAI Agents SDK

## Notes

- Hook installation is automatic after `bun install` when the folder is inside a git worktree.
- Playwright screenshots for manual review should live in `.playwright-cli/`.
