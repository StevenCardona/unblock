# Changelog

What shipped in Unblock, newest first. Format: [Keep a Changelog](https://keepachangelog.com). Rules: [`release-notes.md`](docs/context/delivery/release-notes.md).

## [Unreleased]

### Added

- The team can install, lint, type-check, test and build the monorepo with one command each, and every pull request runs the same checks plus a dependency audit (S01).
- The API runs on port 5446 with `GET /health`, one error format, access and rate-limit checks on every endpoint, and a generated API reference at `/docs` in development (S02).
- API and frontends share one definition of the error response and its global codes in `@unblock/contracts` (S01).
