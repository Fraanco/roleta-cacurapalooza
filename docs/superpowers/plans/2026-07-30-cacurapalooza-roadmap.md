# Cacurapalooza Implementation Roadmap

> **Superseded:** Do not execute this roadmap. It was replaced by `docs/superpowers/plans/2026-07-31-cacurapalooza-v2-roadmap.md` and its four v2 phase plans.

**Approved specification:** `docs/superpowers/specs/2026-07-30-cacurapalooza-webapp-design.md`

The specification spans four independently testable subsystems. Implementation is split so every phase ends with a usable increment:

1. `2026-07-30-cacurapalooza-01-foundation-domain.md`
   - Greenfield workspace, shared contracts, validated content package, deterministic domain engine, IndexedDB journal, and a minimal local participant shell.
2. `2026-07-30-cacurapalooza-02-participant-experience.md`
   - Complete local participant experience: wheel cascade, four categories, Superprize, Desafio Legado, visual identity, accessibility, and offline PWA behavior.
3. `2026-07-30-cacurapalooza-03-operator-results-export.md`
   - PIN-protected facilitator console, runtime minigame controls, recovery actions, results, JSON/CSV exports, session closure, and verified local purge.
4. `2026-07-30-cacurapalooza-04-cloud-sync-recovery-release.md`
   - Cloud API, exact-once synchronization, private Tribunal commits, recovery kit, build/content pinning, deployment, and event rehearsal.

Each plan assumes the preceding plan has been completed and verified. The default implementation method is `subagent-driven-development`, with a fresh implementation agent and two-stage review per task.

## Locked technical direction

- npm workspaces with `apps/web`, `apps/api`, `packages/domain`, `packages/content`, and `packages/contracts`.
- React, TypeScript, and Vite for the iPad client.
- CSS custom properties and focused component styles; no generic component kit that would dilute the Cacurapalooza identity.
- Pure TypeScript domain decisions with Zod at data and API boundaries.
- Dexie over IndexedDB for atomic local storage and replay.
- Vitest, Testing Library, `fake-indexeddb`, and Playwright with WebKit/iPad projects.
- Hono on Cloudflare Workers plus D1 for the session-scoped recovery API.
- A Vite PWA service worker for immutable app shells and offline startup.

## Release gates

- Phase 1: deterministic domain and durable local demo round.
- Phase 2: complete local party flow works offline on the target iPad.
- Phase 3: facilitator can operate, export, verify, close, and recover local sessions without developer tools.
- Phase 4: acknowledged data restores on an empty installation and the full event rehearsal passes.
