# Cacurapalooza v2 Implementation Roadmap

**Approved specification:** `docs/superpowers/specs/2026-07-31-cacurapalooza-webapp-design-v2.md`

The v2 product is split into four independently testable phases. It replaces every 2026-07-30 implementation plan.

1. `2026-07-31-cacurapalooza-v2-01-foundation-local-data.md`
   - Greenfield workspace, v2 content/contracts, deterministic decisions, immutable event journal, build-isolated IndexedDB, launcher registry, and a minimal offline round.
2. `2026-07-31-cacurapalooza-v2-02-participant-experience.md`
   - Complete spectacular participant flow: wheel, three categories, both Quiz modes, cumulative score, Teste Surpresa, Superprize, and Desafio Legado.
3. `2026-07-31-cacurapalooza-v2-03-operator-backup-results.md`
   - Protected facilitator console, runtime category controls, recovery, results, canonical JSON backup/restore, CSV, close/new/purge lifecycle, and local-loss rehearsal.
4. `2026-07-31-cacurapalooza-v2-04-pages-release-rehearsal.md`
   - Immutable static build archive, launcher/PWA scopes, GitHub Pages Actions deployment, event-content gate, and actual-iPad release rehearsal.

## Fixed architecture

- npm workspaces: `apps/web`, `packages/contracts`, `packages/content`, and `packages/domain`.
- React + TypeScript + Vite participant/operator PWA.
- Framework-free TypeScript domain and Zod runtime contracts.
- Dexie/IndexedDB local source of truth; no API, Worker, D1, R2, or sync outbox.
- Frozen `cacurapalooza-launcher-v1` registry plus `cacurapalooza-runtime-{appBuildId}` databases.
- Vitest, Testing Library, `fake-indexeddb`, and Playwright WebKit.
- GitHub Pages custom Actions workflow with append-only `pages-builds` branch.

## Execution order

Each phase starts only after the previous phase checkpoint passes and its working tree is clean. Implementation uses `superpowers:subagent-driven-development`, with a fresh implementation worker and specification/code review for each task.

## Release gates

- Phase 1: one deterministic Prize round survives reload from the immutable local journal.
- Phase 2: every participant flow works offline with full spectacle, scoring, Surprise, and Legacy behavior.
- Phase 3: the facilitator can operate, inspect, export, verify, restore, close, and purge without developer tools.
- Phase 4: the exact Pages artifact passes nested-scope offline tests and the complete physical rehearsal passes on the event iPad.
