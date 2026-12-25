# Changelog

What shipped in Unblock, newest first. Format: [Keep a Changelog](https://keepachangelog.com). Rules: [`release-notes.md`](docs/context/delivery/release-notes.md).

## [Unreleased]

### Added

- The API reads its configurable numbers from the database, starting with the rate-limit maximums; a change applies within 60 seconds and needs no deploy (S03).
- A worker process runs background jobs, and `GET /health` answers 503 when the database is unreachable (S03).
- `pnpm db:generate`, `db:migrate` and `db:seed` manage the database; the last two refuse any server but Neon `dev` (S03).
- The team can install, lint, type-check, test and build the monorepo with one command each, and every pull request runs the same checks plus a dependency audit (S01).
- The API runs on port 5446 with `GET /health`, one error format, access and rate-limit checks on every endpoint, and a generated API reference at `/docs` in development (S02).
- API and frontends share one definition of the error response and its global codes in `@unblock/contracts` (S01).
