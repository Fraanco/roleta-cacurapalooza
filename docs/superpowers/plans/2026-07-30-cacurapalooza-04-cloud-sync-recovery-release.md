# Cacurapalooza Cloud Sync, Recovery, and Release Implementation Plan

> **Superseded:** Do not execute this plan. It was replaced by `docs/superpowers/plans/2026-07-31-cacurapalooza-v2-roadmap.md` and its four v2 phase plans. The v2 architecture has no cloud synchronization.

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add durable cloud backup, exact-once synchronization, privacy-separated Tribunal recovery, immutable-build restore, real-session lifecycle, deployment, and final event rehearsal.

**Architecture:** A Hono Cloudflare Worker exposes the specification's session-scoped API over D1. The local journal remains authoritative for game flow; an asynchronous outbox transports complete transactions and private revisions. Immutable build assets are retained in R2 under content-addressed paths so a replacement iPad can restore through a compatible current client or the exact historical client.

**Tech Stack:** TypeScript, Hono, Cloudflare Workers, D1, R2, Wrangler, Zod, Web Crypto, Dexie, Vitest with Cloudflare Workers pool, Playwright WebKit.

---

## Chunk 1: Cloud contract, exact-once sync, recovery, and release

**Depends on:** `docs/superpowers/plans/2026-07-30-cacurapalooza-03-operator-results-export.md`

**Specification:** `docs/superpowers/specs/2026-07-30-cacurapalooza-webapp-design.md`

### Planned file structure

- `apps/api/src/routes/`: one Hono route module per API resource.
- `apps/api/src/services/`: credential, event, Tribunal, recovery, and lifecycle services.
- `apps/api/src/db/`: D1 statement builders and row mappers.
- `apps/api/migrations/`: append-only D1 schema migrations and privacy triggers.
- `apps/web/src/sync/`: outbox scheduler, HTTP client, error classification, and status projections.
- `apps/web/src/recovery/`: recovery-kit creation/import, integrity verification, migrations, and historical-build handoff.
- `apps/web/src/session/`: real cloud session and closure adapters.
- `scripts/release/`: deterministic build manifest, R2 publication, deployment, and verification.

### Task 1: Scaffold the Worker API and database

**Files:**
- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/wrangler.jsonc`
- Create: `apps/api/vitest.config.ts`
- Create: `apps/api/src/index.ts`
- Create: `apps/api/src/env.ts`
- Create: `apps/api/src/errors.ts`
- Create: `apps/api/src/middleware/requestId.ts`
- Create: `apps/api/src/middleware/errorResponse.ts`
- Create: `apps/api/src/routes/health.ts`
- Create: `apps/api/test/health.test.ts`
- Create: `apps/api/test/migrations.test.ts`
- Create: `apps/api/migrations/0001_sessions_events.sql`
- Create: `apps/api/migrations/0002_private_tribunal.sql`
- Create: `apps/api/migrations/0003_builds_lifecycle.sql`
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Add the API workspace and dependencies**

Declare `@cacurapalooza/api`, internal `"@cacurapalooza/contracts": "*"`, and scripts:

```json
{
  "scripts": {
    "dev": "wrangler dev",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "db:migrate:local": "wrangler d1 migrations apply CACURAPALOOZA_DB --local",
    "db:migrate:remote": "wrangler d1 migrations apply CACURAPALOOZA_DB --remote",
    "deploy": "wrangler deploy"
  }
}
```

Run:

```bash
npm install --workspace @cacurapalooza/api hono zod
npm install -D --workspace @cacurapalooza/api wrangler @cloudflare/vitest-pool-workers
npm install
```

Expected: lockfile updates and npm links the contracts workspace.

- [ ] **Step 2: Write a failing Worker health test**

Use the Cloudflare Vitest pool and `SELF.fetch('/api/health')`. Require `{status:"ok", schemaVersion, appBuildId}` and a request ID response header.

- [ ] **Step 3: Run the test and verify failure**

Run: `npm test --workspace @cacurapalooza/api -- health.test.ts`

Expected: FAIL because the Worker entry/routes do not exist.

- [ ] **Step 4: Implement the Hono shell and environment bindings**

Bindings are `CACURAPALOOZA_DB`, `BUILD_ARCHIVE`, `APP_ORIGIN`, `APP_BUILD_ID`, and `EVENT_SCHEMA_VERSION`. Add consistent JSON errors and CORS restricted to the configured app origin; never log Authorization or recovery secrets.

- [ ] **Step 5: Write failing migration tests**

Apply migrations to isolated D1 and assert tables/indexes for sessions, credentials, event transactions/events, private revisions, votes, content/build manifests, deletion challenges, and sealed status. Assert no exported cross-ledger correlation column exists.

- [ ] **Step 6: Run migration tests and verify failure**

Run: `npm test --workspace @cacurapalooza/api -- migrations`

Expected: FAIL because the D1 schema/tables/triggers do not exist.

- [ ] **Step 7: Implement migrations and run**

Use foreign keys, strict enum checks where SQLite permits, unique event/vote IDs, unique `(session_id, session_sequence)`, and triggers that reject private revision gaps. D1 migrations are append-only after deployment.

Run:

```bash
npm run db:migrate:local --workspace @cacurapalooza/api
npm test --workspace @cacurapalooza/api
npm run typecheck
```

Expected: PASS for health, schema, indexes, and privacy-column assertions.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json apps/api
git commit -m "feat: scaffold cloud recovery api"
```

### Task 2: Create real sessions and recovery credentials

**Files:**
- Create: `apps/api/src/routes/sessions.ts`
- Create: `apps/api/src/services/sessionService.ts`
- Create: `apps/api/src/services/credentialService.ts`
- Create: `apps/api/src/db/sessionStatements.ts`
- Create: `apps/api/test/sessions.test.ts`
- Modify: `apps/api/src/index.ts`
- Create: `apps/web/src/session/CloudSessionClient.ts`
- Create: `apps/web/src/session/createRealPartySession.ts`
- Create: `apps/web/src/session/pendingSessionCreationRepository.ts`
- Create: `apps/web/src/recovery/RecoveryKit.ts`
- Create: `apps/web/src/recovery/downloadRecoveryKit.ts`
- Test: `apps/web/src/session/createRealPartySession.test.ts`
- Test: `apps/web/src/recovery/RecoveryKit.test.ts`
- Modify: `apps/web/src/db/CacurapaloozaDatabase.ts`
- Modify: `apps/web/src/db/schema.ts`
- Modify: `apps/web/src/operator/recovery/SessionLifecyclePanel.tsx`

- [ ] **Step 1: Write failing API session tests**

`POST /sessions` accepts only event-ready content/build pins, full validated snapshot, manifest URL, digest, initial revision-1 configuration, a client-generated 256-bit write-token hash, a client-generated 256-bit recovery-secret hash, and an idempotency request ID. Assert stored hashes only, same-request/same-hash retry returns the same session, same-request/changed-hash conflict, invalid content rejection, and no guest authentication.

- [ ] **Step 2: Run API tests and verify failure**

Run: `npm test --workspace @cacurapalooza/api -- sessions.test.ts`

Expected: FAIL because session creation and credentials do not exist.

- [ ] **Step 3: Implement session/credential services**

Store only the submitted SHA-256 credential hashes plus scopes and rotation version. Credential verification hashes presented tokens and compares bytes in constant time. The API returns the session ID and hash confirmations, never credential plaintext. The client-facing `createRealPartySession` operation still returns/shows the locally generated write token and recovery secret once by combining the confirmed server response with its local creation record.

- [ ] **Step 4: Write failing client/kit tests**

Test content-readiness blocking, atomic local manifest/credential initialization, `transportTarget:"cloud"`, new session ID/sequence/revision/Legacy/lease/PIN setup, recovery kit fields, checksum, download, and rollback when local persistence fails after remote creation. Simulate a lost successful HTTP response: the persisted pending creation record must retry the same request ID/hashes, receive the same session, and recover the original local plaintext secrets without server replay.

- [ ] **Step 5: Run client/kit tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- createRealPartySession RecoveryKit pendingSessionCreation`

Expected: FAIL because client-generated credential retry/resume is not implemented.

- [ ] **Step 6: Implement real-session client and compensating recovery**

Before network access, generate secrets with Web Crypto and durably store a pending creation record containing request ID, plaintext local secrets, and their hashes. Retry is byte-identical. After server confirmation, initialize the real session and require recovery-kit download/re-import checksum verification. Then delete the pending record and every local copy of the recovery secret; retain only the scoped write token. Later rotation/takeover requires the operator to import the separately stored recovery kit. If remote creation succeeds but final local initialization fails, resume from the pending record; do not delete the recoverable cloud session automatically. A development session is never converted into a real one.

- [ ] **Step 7: Run and commit**

Run:

```bash
npm test --workspace @cacurapalooza/api -- sessions.test.ts
npm test --workspace @cacurapalooza/web -- createRealPartySession RecoveryKit
```

Expected: PASS; no plaintext token/secret appears in D1 rows, logs, or exported event records.

```bash
git add apps/api/src apps/api/test apps/web/src/session apps/web/src/recovery apps/web/src/operator/recovery apps/web/src/db
git commit -m "feat: create recoverable real party sessions"
```

### Task 3: Ingest ordered event transactions exactly once

**Files:**
- Create: `apps/api/src/routes/events.ts`
- Create: `apps/api/src/services/eventIngestionService.ts`
- Create: `apps/api/src/db/eventStatements.ts`
- Create: `apps/api/src/services/recoveryManifestService.ts`
- Create: `apps/api/test/events.test.ts`
- Create: `apps/api/test/eventTransactions.test.ts`
- Modify: `apps/api/src/index.ts`

- [ ] **Step 1: Write failing ingestion tests**

`POST /events` accepts complete transaction batches only. Test Bearer write token, strict schema/build/content pins, contiguous sequences, transaction indexes/sizes, duplicate transaction as identical no-op, duplicate ID with changed bytes, internal gap, cross-request gap, partial batch, sealed session, and two concurrent retries.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/api -- events.test.ts eventTransactions.test.ts`

Expected: FAIL because ingestion does not exist.

- [ ] **Step 3: Implement D1 atomic ingestion**

Validate the whole request before SQL. Use one D1 `batch` containing immutable transaction metadata, all events, and session coverage/checksum update; any failed statement rolls back the batch. On uniqueness conflict, read the existing transaction and return duplicate success only when every checksum/ID/sequence matches.

- [ ] **Step 4: Write failing recovery-manifest/event-read tests**

`GET /recovery-manifest` and paginated `GET /events` require the recovery secret, return contiguous coverage/checksums, and never expose credential hashes or private Tribunal data.

- [ ] **Step 5: Run recovery-read tests and verify failure**

Run: `npm test --workspace @cacurapalooza/api -- recoveryManifest`

Expected: FAIL because recovery manifest/event reads do not exist.

- [ ] **Step 6: Implement reads and run**

Run: `npm test --workspace @cacurapalooza/api -- events recoveryManifest`

Expected: PASS for exact-once concurrent retry, gaps, checksums, pagination, and authorization.

- [ ] **Step 7: Commit**

```bash
git add apps/api/src/routes apps/api/src/services apps/api/src/db apps/api/test
git commit -m "feat: ingest exact-once event transactions"
```

### Task 4: Implement atomic private Tribunal commits

**Files:**
- Create: `apps/api/src/routes/tribunalCommits.ts`
- Create: `apps/api/src/services/tribunalCommitService.ts`
- Create: `apps/api/src/db/tribunalStatements.ts`
- Create: `apps/api/src/routes/tribunalRecovery.ts`
- Create: `apps/api/test/tribunalCommits.test.ts`
- Create: `apps/api/test/tribunalPrivacy.test.ts`
- Modify: `apps/api/src/index.ts`

- [ ] **Step 1: Write failing revision/atomicity tests**

`POST /tribunal-commits` accepts one generic event transaction, complete next private state, and optional final vote. Test revision +1, gap, stale changed revision, identical duplicate no-op, vote dedupe, generic/private/vote rollback at every statement, and concurrent identical/non-identical retries.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/api -- tribunalCommits.test.ts`

Expected: FAIL because Tribunal commits do not exist.

- [ ] **Step 3: Implement immutable private revisions and atomic batch**

Insert each private snapshot into an immutable `(internal_session_partition, revision)` row. A trigger rejects any revision other than current maximum +1. Batch the generic transaction/events, private revision, optional vote, and manifest counters. On conflict, return duplicate success only when checksums, event IDs, and optional vote ID match the existing revision.

- [ ] **Step 4: Write failing privacy/recovery tests**

Attempt to persist/export forbidden private fields and direct join keys. `GET /tribunal-state` and `GET /votes` require the recovery secret; the state/votes match the spec fields, votes have no stable ordering guarantee, and generic event reads contain no question/option/vote IDs.

- [ ] **Step 5: Run privacy/recovery tests and verify failure**

Run: `npm test --workspace @cacurapalooza/api -- tribunalPrivacy.test.ts`

Expected: FAIL because strict privacy reads/field rejection are incomplete.

- [ ] **Step 6: Implement privacy-safe reads and run**

Run:

```bash
npm test --workspace @cacurapalooza/api -- tribunalCommits.test.ts
npm test --workspace @cacurapalooza/api -- tribunalPrivacy.test.ts
```

Expected: PASS for revision CAS, exact-once vote, rollback, and no exported join key.

- [ ] **Step 7: Commit**

```bash
git add apps/api/src apps/api/test
git commit -m "feat: add atomic private tribunal backup"
```

### Task 5: Synchronize local outboxes and handle failures

**Files:**
- Create: `apps/web/src/sync/CloudApiClient.ts`
- Create: `apps/web/src/sync/OutboxScheduler.ts`
- Create: `apps/web/src/sync/SyncRuntime.ts`
- Create: `apps/web/src/sync/SyncOutboxRepository.ts`
- Create: `apps/web/src/session/activeSessionRepository.ts`
- Create: `apps/web/src/sync/classifySyncError.ts`
- Create: `apps/web/src/sync/backoff.ts`
- Create: `apps/web/src/sync/syncStatusProjection.ts`
- Test: `apps/web/src/sync/OutboxScheduler.test.ts`
- Test: `apps/web/src/sync/SyncRuntime.test.ts`
- Test: `apps/web/src/sync/SyncOutboxRepository.test.ts`
- Test: `apps/web/src/session/activeSessionRepository.test.ts`
- Test: `apps/web/src/sync/classifySyncError.test.ts`
- Test: `apps/web/src/sync/backoff.test.ts`
- Create: `apps/web/src/operator/recovery/SyncStatusPanel.tsx`
- Test: `apps/web/src/operator/recovery/SyncStatusPanel.test.tsx`
- Modify: `apps/web/src/operator/shell/SessionStatusStrip.tsx`
- Modify: `apps/web/src/operator/recovery/QuarantineSummary.tsx`
- Modify: `apps/web/src/main.tsx`
- Modify: `apps/web/src/bootstrap/initializeLocalSession.ts`
- Modify: `apps/web/src/db/writerLeaseRepository.ts`
- Modify: `apps/web/src/session/createRealPartySession.ts`

- [ ] **Step 1: Write failing scheduler tests**

Test transaction-order upload, no partial transaction requests, atomic `/tribunal-commits`, duplicate acknowledgment, event/private/vote counts, app close/reopen, network/timeouts/429/5xx retry, offline pause, and no deletion of local journal.

- [ ] **Step 2: Run scheduler tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- OutboxScheduler.test.ts`

Expected: FAIL because cloud sync does not exist.

- [ ] **Step 3: Implement scheduler with injected clock/randomness**

Use bounded exponential backoff with deterministic test jitter. Maintain one in-flight transaction per session and prioritize the lowest sequence/private revision. Game commands never await network.

- [ ] **Step 4: Write failing error/quarantine/auth tests**

Classify network/408/429/5xx as retryable; 401/403 as paused-auth; schema/build/content/sequence/private conflicts as blocking; malformed permanent rejects as quarantined. Test write-token rotation through recovery secret and immediate old-token revocation.

- [ ] **Step 5: Run error/auth/repository/runtime tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- classifySyncError SyncOutboxRepository SyncRuntime activeSessionRepository`

Expected: FAIL because acknowledgment/quarantine transactions and normal-runtime lifecycle wiring do not exist.

- [ ] **Step 6: Implement classification, repository transactions, rotation, and operator status**

`SyncOutboxRepository` atomically marks complete generic transactions or private commits acknowledged, and atomically moves permanent rejects to quarantine without touching the journal/private source records. Show acknowledged/pending/quarantined counts separately for generic events, private state, and votes. A quarantined row blocks safe-backup status and automatic retry.

- [ ] **Step 7: Wire and test normal runtime**

`main.tsx` creates one long-lived `SyncRuntime`. It subscribes to `activeSessionRepository`, writer-lease changes, and browser online/offline events. Creating, restoring, or switching to a real cloud session updates the repository and activates sync without a page reload; switching to development, losing the lease, closing/sealing, or unmounting stops it. It ignores target-none sessions and never polls UI state.

- [ ] **Step 8: Run and commit**

Run:

```bash
npm test --workspace @cacurapalooza/web -- OutboxScheduler SyncRuntime SyncOutboxRepository activeSessionRepository classifySyncError backoff SyncStatusPanel
npm run typecheck
```

Expected: PASS for retries, auth pause/rotation, conflict blocking, quarantine, and offline continuation.

```bash
git add apps/web/src/sync apps/web/src/operator apps/web/src/main.tsx apps/web/src/bootstrap apps/web/src/db/writerLeaseRepository.ts apps/web/src/session
git commit -m "feat: synchronize local party outboxes"
```

### Task 6: Restore acknowledged sessions and historical builds

**Files:**
- Create: `apps/web/src/recovery/CloudRecoveryClient.ts`
- Create: `apps/web/src/recovery/verifyRecoveryData.ts`
- Create: `apps/web/src/recovery/rebuildRecoveredSession.ts`
- Create: `apps/web/src/recovery/schemaMigrations.ts`
- Create: `apps/web/src/recovery/handoffHistoricalBuild.ts`
- Create: `apps/web/src/recovery/recoveryStagingRepository.ts`
- Create: `apps/web/src/recovery/installationRegistry.ts`
- Create: `apps/web/src/recovery/RecoveryScreen.tsx`
- Test: `apps/web/src/recovery/CloudRecoveryClient.test.ts`
- Test: `apps/web/src/recovery/verifyRecoveryData.test.ts`
- Test: `apps/web/src/recovery/schemaMigrations.test.ts`
- Test: `apps/web/src/recovery/handoffHistoricalBuild.test.ts`
- Test: `apps/web/src/recovery/recoveryTakeover.test.ts`
- Create: `apps/web/src/recovery/fixtures/schema-v1-session.json`
- Modify: `apps/web/src/db/CacurapaloozaDatabase.ts`
- Modify: `apps/web/src/db/schema.ts`
- Modify: `apps/web/src/session/activeSessionRepository.ts`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing download/integrity tests**

Import a recovery kit, authenticate, download manifest/content/events/private state/votes, and test changed content digest, event gap, incomplete transaction, vote/state checksum, private revision, and manifest mismatch. Verified data must remain read-only until explicit takeover.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- CloudRecoveryClient verifyRecoveryData`

Expected: FAIL because cloud restore does not exist.

- [ ] **Step 3: Implement staged download, verification, and read-only rebuild**

Add staging stores keyed by recovery attempt inside the existing Dexie database. Download and replay into staging without rewriting source records, compare projections/checksums, then atomically copy the complete verified session into final stores and register it as read-only. State plainly that unacknowledged lost-device rows cannot be recovered.

- [ ] **Step 4: Write failing migration/historical handoff tests**

Test a supported fixture migration that leaves source records byte-identical and an unsupported event version that stores the recovery secret only in same-origin `sessionStorage`, navigates to `/builds/{appBuildId}/`, never places the secret in URL/logs, and deletes it from sessionStorage immediately after the historical build consumes it. Takeover tests require operator confirmation, write-token rotation/revocation, replay, writer-lease acquisition, and `sessionSequence=acknowledgedMaximum+1`.

- [ ] **Step 5: Run migration/handoff/takeover tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- schemaMigrations handoffHistoricalBuild recoveryTakeover`

Expected: FAIL because historical transfer cleanup and confirmed token-rotating takeover do not exist.

- [ ] **Step 6: Implement migration registry, handoff, and takeover**

The historical build verifies its own build/content manifest before consuming and immediately deleting the secret/kit from sessionStorage. Its service worker scope is limited to its `/builds/{appBuildId}/` path. Current or historical recovery first exposes a read-only projection; after operator confirmation it rotates/revokes the old write token through the imported recovery kit, replays once more, acquires the lease, continues sequence allocation, and updates `activeSessionRepository` so `SyncRuntime` starts.

- [ ] **Step 7: Run unit/integration tests and commit**

Run:

```bash
npm test --workspace @cacurapalooza/web -- recovery
```

Expected: PASS with mocked API/build fetches for current migration, historical handoff/cleanup, exact pending Tribunal restoration, read-only rebuild, and confirmed takeover. Real Worker/R2 browser recovery is deferred to Task 9.

```bash
git add apps/web/src/recovery apps/web/src/db apps/web/src/session/activeSessionRepository.ts apps/web/src/app/App.tsx
git commit -m "feat: restore acknowledged party sessions"
```

### Task 7: Seal, rotate, export, and delete cloud sessions

**Files:**
- Create: `apps/api/src/routes/sessionLifecycle.ts`
- Create: `apps/api/src/services/sessionLifecycleService.ts`
- Create: `apps/api/test/sessionLifecycle.test.ts`
- Modify: `apps/api/src/index.ts`
- Create: `apps/web/src/session/CloudSessionClosureAdapter.ts`
- Test: `apps/web/src/session/CloudSessionClosureAdapter.test.ts`
- Modify: `apps/web/src/session/SessionLifecycleService.ts`
- Modify: `apps/web/src/operator/recovery/SessionLifecyclePanel.tsx`

- [ ] **Step 1: Write failing API lifecycle tests**

Test token rotation/revocation, close-event acknowledgment prerequisite, zero pending/quarantine client proof, seal revoking every write token, recovery reads after seal, server-side `GET /export`, deletion challenge, wrong/expired challenge, recovery-secret authorization, and complete D1 deletion.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/api -- sessionLifecycle.test.ts`

Expected: FAIL because lifecycle endpoints do not exist.

- [ ] **Step 3: Implement lifecycle endpoints**

Sealing never deletes data. `DELETE /sessions/:id` requires recovery secret plus a short-lived server challenge and deletes the selected session's generic/private/build-reference records transactionally.

- [ ] **Step 4: Write failing web-adapter tests**

Require the exact real sequence: drain outboxes; commit/sync `party_session_closed`; verify acknowledgment/coverage; seal; run cloud recovery drill or final JSON re-import; persist proof; then allow local purge. Test interrupted closing resumes after reload.

- [ ] **Step 5: Run web-adapter tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- CloudSessionClosureAdapter`

Expected: FAIL because the real cloud closure port is not implemented.

- [ ] **Step 6: Implement the cloud adapter and run**

Run:

```bash
npm test --workspace @cacurapalooza/api -- sessionLifecycle
npm test --workspace @cacurapalooza/web -- CloudSessionClosureAdapter SessionLifecycle
```

Expected: PASS for close resume, sealing, backup proof, purge gate, and authenticated deletion.

- [ ] **Step 7: Commit**

```bash
git add apps/api/src apps/api/test apps/web/src/session apps/web/src/operator/recovery
git commit -m "feat: add cloud session lifecycle"
```

### Task 8: Publish immutable builds and deploy

**Files:**
- Create: `scripts/release/create-build-manifest.mjs`
- Create: `scripts/release/publish-build.mjs`
- Create: `scripts/release/release.mjs`
- Create: `scripts/release/verify-published-build.mjs`
- Create: `scripts/release/serve-built-mounts.mjs`
- Test: `scripts/release/create-build-manifest.test.mjs`
- Test: `scripts/release/publish-build.test.mjs`
- Create: `apps/api/src/routes/builds.ts`
- Create: `apps/api/test/builds.test.ts`
- Create: `apps/web/e2e/immutable-build-mount.spec.ts`
- Create: `apps/web/src/sw.ts`
- Modify: `apps/web/playwright.config.ts`
- Modify: `apps/api/wrangler.jsonc`
- Modify: `apps/api/src/index.ts`
- Modify: `apps/web/vite.config.ts`
- Modify: `package.json`

- [ ] **Step 1: Write failing manifest/publication tests**

Derive `appBuildId` from Git commit SHA plus event-schema/content digest, hash every built asset, produce a canonical manifest, reject a dirty source tree, reject overwrite of an existing R2 prefix, and verify upload bytes/checksums.

- [ ] **Step 2: Run release tests and verify failure**

Run: `npm test -- scripts/release`

Expected: FAIL because release tooling does not exist.

- [ ] **Step 3: Implement deterministic build archive tooling**

Implement pure manifest/publication helpers, but do not publish yet. `release.mjs` must first reject a dirty tree, derive one `appBuildId` from clean HEAD + event-schema version + validated content digest, inject that same ID into the Vite child-process environment and Wrangler `--var APP_BUILD_ID:<id>`, then build. Upload helpers target `BUILD_ARCHIVE/builds/{appBuildId}/...`, upload the manifest last, and never delete/overwrite a prefix.

- [ ] **Step 4: Write failing immutable-build route tests**

`GET /builds/:appBuildId/*` serves only manifest-listed R2 assets with immutable cache headers, correct MIME, path traversal rejection, and a service-worker scope restricted to that build path.

- [ ] **Step 5: Run immutable-build route tests and verify failure**

Run: `npm test --workspace @cacurapalooza/api -- builds.test.ts`

Expected: FAIL because the R2 historical-build route does not exist.

- [ ] **Step 6: Implement R2 route and deployment configuration**

The current root app/API deploys through the Worker; historical paths read from R2. Store the immutable build URL/manifest with every new cloud session.

- [ ] **Step 7: Write the failing real-build mount browser suite**

Build the actual Vite application once, then use `serve-built-mounts.mjs` to expose those exact bytes at both `/` and `/builds/test-app-build-id/`. In separate clean browser contexts, load the root app and historical app, install their service workers, reload offline, and assert:

- HTML, JavaScript, CSS, manifest, icons, and service-worker requests stay under the selected mount.
- The UI reports the same injected `appBuildId` and content digest at both mounts.
- The root registration scope is `/`; the historical registration scope is `/builds/test-app-build-id/`.
- After the root worker controls `/`, a navigation to `/builds/test-app-build-id/` still reaches the historical HTML rather than the root navigation fallback.
- The historical worker controls and offline-reloads only its immutable subpath.

- [ ] **Step 8: Run the mount suite and verify failure**

Run:

```bash
npm run build --workspace @cacurapalooza/web
npm run e2e --workspace @cacurapalooza/web -- --project=immutable-build-mount
```

Expected: FAIL because root-relative assets/service-worker registration or the root navigation fallback captures the historical mount.

- [ ] **Step 9: Implement mount-relative assets and isolated service-worker scopes**

Configure Vite with relative asset/manifest URLs. Register `./sw.js` against `document.baseURI` with scope `./`. Use an injected custom worker whose navigation handler inspects its own registration scope: the root-scoped worker must decline every `/builds/**` navigation, while a historical worker may fall back only to the `index.html` inside its own `/builds/{appBuildId}/` scope. `serve-built-mounts.mjs` must serve only the actual `apps/web/dist` bytes at both test mounts; no synthetic HTML is allowed in this suite.

Configure the dedicated `immutable-build-mount` Playwright project on `http://127.0.0.1:4174`, with its one server command receiving `TEST_APP_BUILD_ID=test-app-build-id`. Re-run the Step 8 commands and expect PASS.

- [ ] **Step 10: Authenticate and provision Cloudflare resources**

Run interactively:

```bash
npm exec --workspace @cacurapalooza/api -- wrangler login
npm exec --workspace @cacurapalooza/api -- wrangler d1 create cacurapalooza
npm exec --workspace @cacurapalooza/api -- wrangler r2 bucket create cacurapalooza-builds
```

Copy only returned resource IDs into `apps/api/wrangler.jsonc`; never commit tokens. Do not run remote migrations until the clean-tree dry-run passes.

- [ ] **Step 11: Commit all release tooling and resource configuration**

Run:

```bash
git add package.json package-lock.json scripts/release apps/api apps/web/vite.config.ts apps/web/playwright.config.ts apps/web/e2e/immutable-build-mount.spec.ts apps/web/src/sw.ts
git commit -m "chore: add immutable cloud release pipeline"
git status --short
```

Expected: commit succeeds and `git status --short` has no output. Do not generate or publish an `appBuildId` from uncommitted release configuration.

- [ ] **Step 12: Run the clean-tree release dry-run**

Run:

```bash
node scripts/release/release.mjs --dry-run
```

Expected: the script derives one ID before building, injects it into web and Worker, runs lint/typecheck/tests/build plus the `immutable-build-mount` browser suite against the actual output, verifies asset manifests, creates an OS temporary directory with `mkdtemp`, executes `wrangler deploy --dry-run --outdir <temporary-directory>` without network publication, and removes that directory in `finally`. It must not write `.wrangler/dry-run` or any unignored source-tree artifact. The embedded client and Worker IDs must equal the manifest ID, both root and historical mounts must pass, and `git status --short` remains empty.

- [ ] **Step 13: Apply remote migrations, publish, deploy, and verify**

After confirming the configured D1 target:

```bash
npm run db:migrate:remote --workspace @cacurapalooza/api
node scripts/release/release.mjs --publish
```

Expected: the clean-tree script refuses any changed source; re-runs the real-build mount suite, uploads asset bytes, uploads the manifest last, deploys the Worker with the same ID, then runs `verify-published-build.mjs`. Published checksums, API health, current app, and immutable historical reload all pass.

### Task 9: Run end-to-end recovery and event rehearsal

**Files:**
- Create: `apps/web/e2e/cloud-sync.spec.ts`
- Create: `apps/web/e2e/cloud-recovery.spec.ts`
- Create: `apps/web/e2e/cloud-tribunal.spec.ts`
- Create: `apps/web/e2e/cloud-lifecycle.spec.ts`
- Create: `apps/web/e2e/setup-cloud-e2e.mjs`
- Create: `apps/web/e2e/cleanup-cloud-e2e.mjs`
- Create: `apps/web/e2e/seed-cloud-e2e.mjs`
- Create: `apps/web/e2e/run-cloud-e2e-servers.mjs`
- Create: `apps/web/e2e/fixtures/event-content.json`
- Create: `apps/web/e2e/fixtures/historical-build/index.html`
- Create: `apps/web/e2e/fixtures/historical-build/manifest.json`
- Modify: `apps/web/playwright.config.ts`
- Create: `apps/web/.env.e2e`
- Create: `apps/api/wrangler.e2e.jsonc`
- Modify: `apps/api/package.json`
- Create: `packages/content/src/assertEventContent.ts`
- Test: `packages/content/src/assertEventContent.test.ts`
- Modify: `packages/content/package.json`
- Modify: `package-lock.json`
- Create: `docs/rehearsals/cacurapalooza-event-rehearsal.md`

- [ ] **Step 1: Write failing cloud E2E suites**

Against an isolated local Worker/D1, test online→offline→online exact-once sync, reload with pending rows, timeouts/duplicates, 401 rotation, quarantine, device loss after every Tribunal state, replacement-client restore, immutable historical handoff, close/seal/export/purge, and recovery-secret deletion.

- [ ] **Step 2: Run local cloud E2E and verify failure**

Run: `npm run e2e --workspace @cacurapalooza/web -- --project=cloud-ipad-webkit --grep "cloud"`

Expected: FAIL because the `cloud-ipad-webkit` project/two-server fixture is not configured.

- [ ] **Step 3: Configure isolated multi-server E2E**

Use fixed local-only endpoints:

- Web: `http://127.0.0.1:4173`, started with `npm run dev --workspace @cacurapalooza/web -- --mode e2e --host 127.0.0.1 --port 4173`.
- API: `http://127.0.0.1:8787`, started with `npm run dev --workspace @cacurapalooza/api -- --config wrangler.e2e.jsonc --local --port 8787 --persist-to ../../.wrangler/e2e`.
- `.env.e2e`: `VITE_API_BASE_URL=http://127.0.0.1:8787`.
- `wrangler.e2e.jsonc`: local D1/R2 bindings, `APP_ORIGIN=http://127.0.0.1:4173`, `E2E_ONLY=true`, and no production database/bucket IDs.

`setup-cloud-e2e.mjs` resolves `.wrangler/e2e`, refuses any path outside the repository, removes only that directory, applies migrations with:

```bash
npm exec wrangler d1 migrations apply CACURAPALOOZA_DB --config apps/api/wrangler.e2e.jsonc --local --persist-to .wrangler/e2e
```

Then `seed-cloud-e2e.mjs` validates a synthetic, explicitly test-only `contentStatus:"event"` package containing deterministic fictional facts/recipients and seeds its content/build manifest plus the committed historical fixture assets into local R2 under `builds/e2e-historical/`. Tests never import this fixture through normal runtime or release tooling.

Do not use Playwright `globalSetup`/`globalTeardown` for filesystem initialization because Playwright starts configured `webServer` processes before global setup. Instead, configure one `cloud-ipad-webkit` `webServer` command that runs `run-cloud-e2e-servers.mjs`. The wrapper must:

1. Run `setup-cloud-e2e.mjs` and apply migrations before spawning Wrangler.
2. Spawn Wrangler, wait for its health endpoint, run `seed-cloud-e2e.mjs` through the live test-only helpers, then spawn Vite.
3. Expose readiness only after both servers and seed verification succeed.
4. Forward logs and fail fast if either child exits.
5. On `SIGINT`, `SIGTERM`, or normal Playwright shutdown, terminate both children, await their exit, and only then run `cleanup-cloud-e2e.mjs`.

Configure the dedicated project with `workers:1`, `fullyParallel:false`, that single wrapper server, and no global setup/cleanup hooks. Cloud E2E uses only the hard-coded local API URL. Only reset/seed helper routes require `E2E_ONLY=true`; the real recovery-secret + challenge protected `DELETE /sessions/:id` remains present and tested in both local and production builds.

- [ ] **Step 4: Run the full automated gate**

Run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run verify:bundle --workspace @cacurapalooza/web
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit
npm run e2e --workspace @cacurapalooza/web -- --project=cloud-ipad-webkit
```

Expected: every command exits 0; participant, operator, sync, recovery, privacy, and lifecycle suites pass.

- [ ] **Step 5: Commit the isolated cloud harness and event-content gate**

Run `npm install -D --workspace @cacurapalooza/content tsx`, then add `content:check:event: tsx src/assertEventContent.ts` to the content workspace. Verify the committed synthetic fixture is explicitly test-only and that the real content still fails the event-readiness gate while `contentStatus:"development"`.

Run:

```bash
npm test --workspace @cacurapalooza/content -- assertEventContent.test.ts
npm run content:check:event --workspace @cacurapalooza/content
```

Expected: the unit test PASSes and the readiness command exits non-zero with a development-content error. Commit the automated harness, gate, and blank rehearsal template before any release attempt:

```bash
git add apps/web/e2e apps/web/playwright.config.ts apps/web/.env.e2e apps/api/wrangler.e2e.jsonc apps/api/package.json packages/content/src/assertEventContent.ts packages/content/src/assertEventContent.test.ts packages/content/package.json package-lock.json docs/rehearsals/cacurapalooza-event-rehearsal.md
git commit -m "test: add isolated cloud release harness"
git status --short
```

Expected: the status command has no output.

- [ ] **Step 6: Complete and approve event content**

Replace development-only Quiz facts/copy and recipient mappings only with user-approved Franco/Lustri/Ambos content, then set `contentStatus:"event"`.

Run:

```bash
npm test --workspace @cacurapalooza/content -- fullContentContract.test.ts eventContentReadiness.test.ts canonicalContent.test.ts
npm run content:check:event --workspace @cacurapalooza/content
```

Expected: tests PASS and the command prints exactly `EVENT_CONTENT_READY <UPPERCASE_SHA256_DIGEST>`. If approved facts or recipient mappings are unavailable, stop here and do not invent them or create a real session.

Commit the approved content:

```bash
git add packages/content/src/party-content.json
git commit -m "content: approve cacurapalooza event package"
git status --short
```

Expected: the status command has no output. Then run `node scripts/release/release.mjs --publish`. Confirm the deployed build reports that exact content digest before any real-session creation. Never mutate content in an already-open session.

- [ ] **Step 7: Execute the physical event rehearsal**

On the actual iPad:

1. Install the deployed HTTPS PWA.
2. Pass storage persistence and cloud create/write/read recovery self-tests.
3. Download and store the recovery kit separately.
4. Run at least 20 rounds covering every category and each sole-category mode.
5. Change category availability during a round and verify only the next round changes.
6. Complete at least three Legacy successions and accumulate Tribunal votes.
7. Go offline for several rounds, reload, reconnect, and reach zero pending/quarantined rows.
8. Restore the acknowledged session on an empty client and compare checksums/aggregates.
9. Export all files and verify final JSON re-import.
10. Close/seal the rehearsal session, run cloud recovery proof, start a new test session, and purge only the proved local archive.
11. Re-run actual-device performance, reduced-motion, bright/dim readability, and both-orientation checks.

Record date, deployed URL, `appBuildId`, content digest, device/iPadOS, counts, measured thresholds, restore checksums, failures, and sign-off in `docs/rehearsals/cacurapalooza-event-rehearsal.md`.

- [ ] **Step 8: Create the real party session**

Only after every rehearsal row is PASS: create a new real party session with revision-1 all categories (or the facilitator's explicitly saved initial subset), confirm seed Legacy, set the event PIN, download its unique recovery kit, and do one non-destructive readiness round before guests arrive.

- [ ] **Step 9: Commit rehearsal evidence**

```bash
git add docs/rehearsals/cacurapalooza-event-rehearsal.md
git commit -m "test: record cacurapalooza release rehearsal"
git status --short
```

Expected: the status command has no output.

### Phase 4 completion checkpoint

- [ ] `git status --short` has no unintended changes.
- [ ] `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and full iPad WebKit E2E all exit 0.
- [ ] The deployed current URL and immutable `/builds/{appBuildId}/` URL pass checksum/control verification.
- [ ] A real acknowledged session restores on an empty client with matching journal, private revision, vote totals, content digest, and results.
- [ ] Raw Tribunal exports contain no nickname, time, installation, sequence, round, event, or stable serialization order.
- [ ] The real session's recovery kit is stored separately from the event iPad.
- [ ] The physical rehearsal document contains PASS for every required flow, offline/recovery check, and measured device threshold.
