# Unblock

*Desbloquea tu inglés.* A game-like PWA where Spanish-speaking tech professionals learn the English of their job — dailies, Slack, emails, tickets, client meetings, interviews. It measures each skill (listening, speaking, reading, writing) separately and builds a personal path of 2D worlds with AI-generated exercises, study notes, rewards and reminders.

> **Unblock** is the product name, decided on 2026-12-25 ([`docs/context/knowledge-base/17-marca.md`](docs/context/knowledge-base/17-marca.md)).

| | |
| --- | --- |
| Stack | TypeScript only · pnpm + Turborepo monorepo · API: Node.js + Express 5 · Web: Next.js PWA · Admin: Next.js · Neon Postgres + Drizzle + pgvector · Better Auth · AI Gateway (Gemini, Groq, Azure Speech → paid providers later) · Cloudflare R2 · pg-boss · Resend · PostHog · Sentry |
| Status | Foundation in progress (milestone M0). What is built and what is next: [`docs/specs/README.md`](docs/specs/README.md) |

## Getting started

Needs Node.js (version in `.nvmrc`) and pnpm 12 (`npm install -g pnpm@12`; the exact version comes from `packageManager`).

```bash
pnpm install
pnpm dev          # needs apps/api/.env: copy apps/api/.env.example
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm format
pnpm audit --audit-level=high
```

All commands: [`AGENTS.md`](AGENTS.md) §9.

## Documentation map

| I want to… | Read |
| --- | --- |
| Understand the product (start here) | [`docs/context/knowledge-base/README.md`](docs/context/knowledge-base/README.md) |
| See how it is built (overview) | [`docs/context/architecture.md`](docs/context/architecture.md) |
| Write code the project's way | [`docs/context/engineering/`](docs/context/engineering/README.md) |
| Work on the API | [`docs/context/backend/`](docs/context/backend/README.md) |
| Work on the web app or the admin | [`docs/context/frontend/`](docs/context/frontend/README.md) |
| Work on AI features | [`docs/context/ai/`](docs/context/ai/README.md) |
| Branch, commit, open a PR, run CI, deploy | [`docs/context/delivery/`](docs/context/delivery/version-control.md) |
| Follow the roadmap, SaaS readiness, operations and diagrams | [`docs/context/project/`](docs/context/project/README.md) |
| Know which skills, MCP servers and plugins agents use | [`docs/context/tooling.md`](docs/context/tooling.md) |
| See the tables | [`docs/context/data-model.md`](docs/context/data-model.md) |
| Know how security is handled | [`docs/context/security.md`](docs/context/security.md) |
| Know why things are the way they are | [`docs/context/decisions.md`](docs/context/decisions.md) |
| Know what is built, what is next and the phase 2 backlog | [`docs/specs/README.md`](docs/specs/README.md) |
| See the visual system | [`docs/design/DESIGN.md`](docs/design/DESIGN.md) |
| Change code | [`AGENTS.md`](AGENTS.md) first |
