# Cacurapalooza v2 Phase 3: Operator, Backup, and Results

**Prerequisite:** Phase 2 checkpoint is green and the working tree is clean.

**Approved specification:** `docs/superpowers/specs/2026-07-31-cacurapalooza-webapp-design-v2.md`

**Goal:** Give the facilitator a protected, touch-safe console that can operate and recover the party, inspect all named and anonymous results, produce and verify canonical local backups, export safe CSVs, and enforce the close/new/restore/purge lifecycle without developer tools or cloud services.

**Architecture:** Operator actions use the same Phase-1 command coordinator and append-only semantic journal as participant actions. Results are rebuilt projections. JSON generation/verification receipts live in the separate operational receipt store, including after session close. Imports are isolated under an attempt ID until complete verification and an explicit activation decision. Nothing uploads runtime data.

**Scope rule:** This phase remains entirely local to the browser. Do not add an API, authentication service, analytics SDK, remote storage, or sync/outbox abstraction.

---

## Chunk 1: Operate and inspect the live party

### Task 1: Add PIN entry, readiness diagnostics, and category controls

**Files:**
- Create: `apps/web/src/operator/auth/verifyEventPin.ts`
- Test: `apps/web/src/operator/auth/verifyEventPin.test.ts`
- Create: `apps/web/src/operator/OperatorGate.tsx`
- Test: `apps/web/src/operator/OperatorGate.test.tsx`
- Create: `apps/web/src/operator/OperatorConsole.tsx`
- Create: `apps/web/src/operator/screens/ReadinessScreen.tsx`
- Create: `apps/web/src/operator/screens/CategoryControlsScreen.tsx`
- Test: `apps/web/src/operator/screens/CategoryControlsScreen.test.tsx`
- Create: `apps/web/src/operator/readiness/runLocalReadiness.ts`
- Test: `apps/web/src/operator/readiness/runLocalReadiness.test.ts`
- Create: `apps/web/src/operator/readiness/BackupStatusPort.ts`
- Modify: `apps/web/src/app/App.tsx`
- Modify: `packages/content/src/party-content.json`
- Modify: `packages/content/src/validateContent.ts`
- Test: `packages/content/src/validateContent.test.ts`

- [ ] **Step 1: Write failing PIN and navigation tests**

Require a hidden operator entry gesture/route, event PIN verification, no PIN persistence beyond the current page lifetime, lock/back to participant flow, retry without revealing expected PIN, and the disclosure that the PIN prevents casual access rather than determined inspection. The bundled value is a digest/config value, never represented as server security.

- [ ] **Step 2: Write failing readiness and category tests**

Test content validation, a disposable IndexedDB open/write/delete probe, persistent-storage result, cache/offline status, writer-lease status, export capability, accepted no-cloud risk, and exact actionable failures. Define `BackupStatusPort` now and inject fake receipt status in tests. When persistent storage is denied for an existing session, continuing requires a generation receipt created after the denial gate opened, exported through the then-current maximum sequence, plus an explicit operator acknowledgment that the newly generated file was saved externally; an older/current-at-page-load receipt is insufficient. Task 4 supplies the receipt-backed adapter. Test all seven non-empty category subsets, rejection of the empty set in UI and domain, weight-range preview, revision increment, and next-round-only activation while an active round retains its pinned revision.

- [ ] **Step 3: Run and verify failure**

```bash
npm test --workspace @cacurapalooza/content -- validateContent
npm test --workspace @cacurapalooza/web -- verifyEventPin OperatorGate runLocalReadiness CategoryControlsScreen
```

Expected: FAIL because the operator surface does not exist.

- [ ] **Step 4: Implement the protected shell and diagnostics**

Use session-memory unlock state. `runLocalReadiness` reports facts; its write probe uses a separately named disposable database/store and deletes it afterward, never appending a semantic or operational record. Persistent storage denial opens a timestamped/session/maximum-sequence risk gate. The gate remains blocked until `BackupStatusPort` observes a later receipt covering that maximum and the operator checks the external-storage acknowledgment; the acknowledgment alone never substitutes for generation.

- [ ] **Step 5: Implement configuration commits and run**

All saves dispatch `changeAvailability` through the coordinator. The console renders committed revision/current-versus-next-round state from projections.

```bash
npm test --workspace @cacurapalooza/content -- validateContent
npm test --workspace @cacurapalooza/web -- verifyEventPin OperatorGate runLocalReadiness CategoryControlsScreen
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/content apps/web/src/operator apps/web/src/app/App.tsx
git commit -m "feat: add protected operator controls"
```

### Task 2: Add safe live recovery and Legacy moderation

**Files:**
- Create: `packages/domain/src/operator/emergencyEndRound.ts`
- Create: `packages/domain/src/operator/replaceActiveLegacy.ts`
- Create: `packages/domain/src/operator/resolvePendingLegacy.ts`
- Test: `packages/domain/src/operator/operatorRecovery.test.ts`
- Modify: `packages/domain/src/index.ts`
- Create: `apps/web/src/operator/screens/ActiveRoundRecoveryScreen.tsx`
- Create: `apps/web/src/operator/screens/LegacyModerationScreen.tsx`
- Test: `apps/web/src/operator/screens/OperatorRecovery.test.tsx`
- Modify: `apps/web/src/operator/OperatorConsole.tsx`
- Modify: `apps/web/src/app/ParticipantFlowRouter.tsx`

- [ ] **Step 1: Write failing domain recovery tests**

Cover emergency end from every ordinary nonterminal participant state; one atomic `round_abandoned(reason=operator_emergency)` plus pending `superprize_resolved(refused)`; idempotent replay; and no emergency command on a terminal round. `LEGACY_SUCCESSOR_PENDING` is a special recovery: first atomically activate one committed safe system successor/archive the old challenge, then and only then allow the round to terminate if it is still nonterminal. Test that order and reject generic abandonment while the sentinel remains. Also cover custom Legacy approve/reject, participant-left fallback, and active-Legacy replacement only from Idle when no presented offer references it, with durable reason and snapshot.

- [ ] **Step 2: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- operatorRecovery`

Expected: FAIL on missing operator decisions.

- [ ] **Step 3: Implement pure recovery decisions**

Return complete event-ready batches. Never let the console append directly, bypass semantic validation, or resolve a pending modifier separately.

- [ ] **Step 4: Write failing console/router tests**

Require a one-tap emergency action followed by explicit confirmation, exact impact preview, positive neutral ending, recovery after reload, custom challenge review with full safety copy, rejection back to editing, safe fallback activation, and legal-state explanations when replacement is blocked.

- [ ] **Step 5: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- OperatorRecovery ParticipantFlowRouter`

Expected: FAIL because the coordinator-backed screens are absent.

- [ ] **Step 6: Implement, run, and commit**

```bash
npm test --workspace @cacurapalooza/domain -- operatorRecovery
npm test --workspace @cacurapalooza/web -- OperatorRecovery ParticipantFlowRouter
git add packages/domain apps/web/src/operator apps/web/src/app/ParticipantFlowRouter.tsx
git commit -m "feat: add operator recovery and legacy moderation"
```

### Task 3: Build complete replay-derived results

**Files:**
- Create: `packages/domain/src/results/projectResults.ts`
- Create: `packages/domain/src/results/projectRanking.ts`
- Create: `packages/domain/src/results/projectBothResults.ts`
- Test: `packages/domain/src/results/resultsProjection.test.ts`
- Modify: `packages/domain/src/index.ts`
- Create: `apps/web/src/operator/screens/ResultsScreen.tsx`
- Create: `apps/web/src/operator/components/RankingTable.tsx`
- Create: `apps/web/src/operator/components/BothVotesTable.tsx`
- Create: `apps/web/src/operator/components/ResultFilters.tsx`
- Test: `apps/web/src/operator/screens/ResultsScreen.test.tsx`
- Modify: `apps/web/src/operator/OperatorConsole.tsx`

- [ ] **Step 1: Write failing projection tests**

From journal events only, derive cumulative ranking by points then first-achieved order, successful answers per nickname, Franco/Lustri accuracy, each named Ambos vote and resulting leader/minority outcome, anonymous aggregates separately, question totals/percentages, rounds, Missions, Prizes/Superprizes, Legacy history, and configuration history. Include duplicate display casing with one normalized identity and replay equivalence after projection deletion.

- [ ] **Step 2: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- resultsProjection`

Expected: FAIL because complete results projections do not exist.

- [ ] **Step 3: Implement projections**

Do not persist independent totals as new truths. Reuse score and Ambos calculations, and make stable ordering explicit in fixtures.

- [ ] **Step 4: Write failing protected-results UI tests**

Require ranking hidden from participant routes, named and anonymous filters, per-question vote/percentage drilldown, accents preserved, large touch filters, empty states, and refresh after a newly committed event without page reload.

- [ ] **Step 5: Run UI tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- ResultsScreen`

Expected: FAIL because the protected result screens are not implemented.

- [ ] **Step 6: Implement, run, and commit**

```bash
npm test --workspace @cacurapalooza/domain -- resultsProjection
npm test --workspace @cacurapalooza/web -- ResultsScreen
git add packages/domain apps/web/src/operator
git commit -m "feat: add protected party results"
```

---

## Chunk 2: Export, verify, recover, and retire data safely

### Task 4: Generate canonical JSON backups and operational receipts

**Files:**
- Modify: `packages/contracts/src/backup.ts`
- Test: `packages/contracts/src/backup.test.ts`
- Modify: `packages/contracts/src/index.ts`
- Create: `apps/web/src/backup/canonicalizePayload.ts`
- Create: `apps/web/src/backup/hashPayload.ts`
- Create: `apps/web/src/backup/generateBackup.ts`
- Test: `apps/web/src/backup/canonicalizePayload.test.ts`
- Test: `apps/web/src/backup/generateBackup.test.ts`
- Create: `apps/web/src/receipts/ReceiptRepository.ts`
- Test: `apps/web/src/receipts/ReceiptRepository.test.ts`
- Create: `apps/web/src/operator/screens/BackupScreen.tsx`
- Test: `apps/web/src/operator/screens/BackupScreen.test.tsx`
- Modify: `apps/web/src/operator/readiness/BackupStatusPort.ts`
- Test: `apps/web/src/operator/readiness/runLocalReadiness.test.ts`
- Modify: `apps/web/src/operator/OperatorConsole.tsx`
- Modify: `apps/web/src/db/CacurapaloozaDatabase.ts`

- [ ] **Step 1: Write failing canonical-envelope tests**

Pin the exact envelope `{ format, canonicalization:"RFC8785-JCS", checksumAlgorithm:"SHA-256", payload, checksum }`. Use official RFC 8785 fixtures plus accents/astral Unicode; uppercase SHA-256 over UTF-8 JCS bytes of `payload` only; no BOM; deterministic output. Generation rejects unsupported Unicode, non-finite numbers, unsafe integers, malformed transactions, and missing content snapshot. Raw-byte duplicate-key rejection and imported checksum drift belong to Task 5's duplicate-aware parser/verifier.

- [ ] **Step 2: Write failing snapshot/receipt tests**

Take one immutable transaction snapshot through sequence N, rebuild every exported projection from only transactions through N, and include complete ordered transactions, pinned schema/build/content and snapshot, projection/sub-checksums, configuration, scores, objective answers, named/anonymous Ambos votes, Legacy, and generation metadata. Events committed after the snapshot begins must not enter its projections or checksum. Append a generation receipt only after the in-memory file/checksum succeeds and before share/download; receipt fields are session/export/N/checksum/filename/time and are not semantic events. Closing a session still permits receipt writes. A failed share is reported as “generated,” never “stored externally.”

- [ ] **Step 3: Run and verify failure**

```bash
npm test --workspace @cacurapalooza/contracts -- backup
npm test --workspace @cacurapalooza/web -- canonicalizePayload generateBackup ReceiptRepository BackupScreen
```

Expected: FAIL on missing backup contracts/services.

- [ ] **Step 4: Implement contracts, generation, and receipts**

Use Web Crypto for SHA-256 and an RFC 8785-compatible implementation with pinned fixture behavior. Generate fully in memory and expose Blob/share/download only after receipt persistence. Receipt storage is append-only and separate from the journal. Implement the receipt-backed `BackupStatusPort` with receipt creation time and exported-through sequence; retest that only a receipt created after the persistence-denial gate and covering its required maximum can pair with external-storage acknowledgment. A missing/corrupt receipt store returns conservative status rather than inferring success from journal data.

- [ ] **Step 5: Implement reminder/status semantics**

Derive rounds since the latest generation receipt's exported-through sequence. Show the persistent warning at exactly 10 settled rounds; verification never resets it. State clearly that browser loss/clearing loses records newer than the latest externally saved file and ask the operator to confirm the file exists in Files/iCloud without claiming to verify that fact.

- [ ] **Step 6: Run and commit**

```bash
npm test --workspace @cacurapalooza/contracts -- backup
npm test --workspace @cacurapalooza/web -- canonicalizePayload generateBackup ReceiptRepository BackupScreen runLocalReadiness
git add packages/contracts apps/web/src/backup apps/web/src/receipts apps/web/src/operator apps/web/src/db/CacurapaloozaDatabase.ts
git commit -m "feat: generate canonical local backups"
```

### Task 5: Verify, stage, and activate restores without rollback

**Files:**
- Create: `apps/web/src/backup/parseBackup.ts`
- Create: `apps/web/src/backup/verifyBackup.ts`
- Create: `apps/web/src/backup/compareSessionHistories.ts`
- Create: `apps/web/src/backup/RestoreStagingRepository.ts`
- Create: `apps/web/src/backup/activateRestore.ts`
- Test: `apps/web/src/backup/verifyBackup.test.ts`
- Test: `apps/web/src/backup/restoreActivation.test.ts`
- Create: `apps/web/src/operator/screens/VerifyRestoreScreen.tsx`
- Test: `apps/web/src/operator/screens/VerifyRestoreScreen.test.tsx`
- Modify: `apps/web/src/operator/OperatorConsole.tsx`
- Modify: `apps/web/src/launcher/LauncherRegistry.ts`

- [ ] **Step 1: Write failing verification/staging tests**

Parse selected raw bytes with a duplicate-aware JSON parser before object materialization; prove duplicate-key rejection cannot be bypassed by `JSON.parse`. Validate envelope/schema/content/checksum/sub-checksums/sequence/transaction completeness, independently replay projections, and report exact mismatch paths. Stage under an isolated attempt ID. A failure leaves journal, lease, active pointer, receipts, and every other session unchanged. Only a passing verification adds a verification receipt, and that receipt never changes the backup reminder.

- [ ] **Step 2: Write failing comparison/activation matrix**

Cover: empty installation open import requiring confirmation and continuing at imported max+1; closed import remaining read-only; same-session divergent shared sequence as hard conflict; older/equal import as verification-only; local strict superset remaining authoritative; imported strict superset of a byte-identical prefix requiring confirmation and a local read-only pre-replacement snapshot; canceled activation; and build mismatch routing to the pinned immutable build rather than opening its database from the current build. For writable activation, keep the existing active pointer unchanged while CAS-writing a versioned `activation-pending` handoff into the frozen registry's existing handoff field; acquire the target writer lease; under confirmed ownership atomically create the pre-replacement snapshot and replace the selected session when needed; replay-verify the owned target; only then CAS the active pointer and clear the handoff before exposing sequence max+1.

- [ ] **Step 3: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- verifyBackup restoreActivation`

Expected: FAIL because isolated import and activation do not exist.

- [ ] **Step 4: Implement verification and staging**

Preserve imported source bytes and canonical transactions byte-identically. Never mutate a runtime database belonging to another `appBuildId`; use the frozen launcher's already-versioned handoff value without changing its schema version. Bootstrap reconciles `activation-pending`: if the target can be acquired and independently verified it resumes the protocol; otherwise it releases any acquired target lease, removes only the pending handoff, and retains the old pointer/session. Staging, conflict, cancel, failed handoff CAS, failed lease acquisition, failed snapshot/replacement, or failed owned replay cannot change the active pointer or expose a writable coordinator/next sequence.

- [ ] **Step 5: Write failing verification UI tests**

Require file picker/import, progress, exact pass/fail report, read-only preview, session/build/content identity, conflict explanation, irreversible-action wording, explicit activation confirmation, cancel, and safe return to the still-authoritative session.

- [ ] **Step 6: Run UI tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- VerifyRestoreScreen`

Expected: FAIL because the restore UI is not implemented.

- [ ] **Step 7: Implement UI, run, and commit**

```bash
npm test --workspace @cacurapalooza/web -- verifyBackup restoreActivation VerifyRestoreScreen
git add apps/web/src/backup apps/web/src/operator apps/web/src/launcher/LauncherRegistry.ts
git commit -m "feat: verify and restore local backups"
```

### Task 6: Export formula-safe result CSVs

**Files:**
- Create: `apps/web/src/export/csv.ts`
- Create: `apps/web/src/export/exportResultCSVs.ts`
- Test: `apps/web/src/export/csv.test.ts`
- Test: `apps/web/src/export/exportResultCSVs.test.ts`
- Create: `apps/web/src/operator/components/CsvExportPanel.tsx`
- Test: `apps/web/src/operator/components/CsvExportPanel.test.tsx`
- Modify: `apps/web/src/operator/OperatorConsole.tsx`

- [ ] **Step 1: Write failing CSV tests**

Produce separate UTF-8 BOM, RFC 4180 files for ranking, rounds, objective answers, Ambos votes/percentages, Missions, Legacy, Prizes/Superprizes, and configuration history. Preserve accents, commas, quotes, CR/LF, and neutralize cells whose first non-whitespace character is `=`, `+`, `-`, `@`, tab, or carriage return. Assert stable headers/order and named versus anonymous representation.

- [ ] **Step 2: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- csv exportResultCSVs CsvExportPanel`

Expected: FAIL because CSV export is absent.

- [ ] **Step 3: Implement, run, and commit**

Exports consume rebuilt result projections rather than querying ad hoc UI state.

```bash
npm test --workspace @cacurapalooza/web -- csv exportResultCSVs CsvExportPanel
git add apps/web/src/export apps/web/src/operator
git commit -m "feat: export party result csvs"
```

### Task 7: Enforce close, new-session, and proof-gated purge lifecycle

**Files:**
- Create: `packages/domain/src/session/closePartySession.ts`
- Test: `packages/domain/src/session/sessionLifecycle.test.ts`
- Modify: `packages/domain/src/index.ts`
- Create: `apps/web/src/backup/evaluatePurgeProof.ts`
- Create: `apps/web/src/backup/purgeArchivedSession.ts`
- Test: `apps/web/src/backup/purgeArchivedSession.test.ts`
- Create: `apps/web/src/operator/screens/SessionLifecycleScreen.tsx`
- Test: `apps/web/src/operator/screens/SessionLifecycleScreen.test.tsx`
- Modify: `apps/web/src/operator/OperatorConsole.tsx`
- Modify: `apps/web/src/launcher/LauncherRegistry.ts`
- Modify: `apps/web/src/session/SessionRepository.ts`
- Test: `apps/web/src/session/sessionLifecycleIntegration.test.ts`

- [ ] **Step 1: Write failing close/new tests**

Close only with no active round and no pending Legacy successor; append `party_session_closed` as the final semantic event with reason, pre-close max/counts, and content digest; reject every later semantic write while allowing operational generation/verification receipts. Then CAS-update that launcher record's lifecycle to `archived` using the existing versioned handoff field/schema. If a crash occurs after the final journal event but before CAS, bootstrap treats the journal event as authoritative and idempotently reconciles the launcher lifecycle before offering any session action. Start new by calling the existing Phase-1 `startSession` decider and passing its validated revision-1 batch into `SessionRepository.bootstrap`; require a new ID, sequence 1, fresh scores, pinned content, configuration revision 1, and seed Legacy, and never reuse the closed session's identity or projections.

- [ ] **Step 2: Write failing purge-proof matrix**

Require a selected, successfully re-imported final backup with matching session/content identity, local maximum sequence, `party_session_closed` as its last complete transaction, equivalent final projections/sub-checksums, and a verification receipt matching exact checksum/through-sequence. Reject merely generated, stale, open, prefix-only, wrong-build/content, or divergent files.

- [ ] **Step 3: Run and verify failure**

```bash
npm test --workspace @cacurapalooza/domain -- sessionLifecycle
npm test --workspace @cacurapalooza/web -- purgeArchivedSession
```

Expected: FAIL on missing lifecycle/proof enforcement.

- [ ] **Step 4: Implement lifecycle decisions and crash-safe exact-target purge**

Before deletion, resolve and compare the selected party session, its build-isolated database records, launcher entry, proof receipt, and external file identity. Use the frozen registry's existing versioned handoff shape—without a schema upgrade—for an idempotent cross-database protocol: CAS the selected launcher record from `archived` to a `purging` handoff with exact proof metadata; delete only that session's runtime/staging/snapshot data; then CAS-remove that one launcher entry. Bootstrap reconciliation resumes any `purging` handoff from its stored proof metadata after crash/reload and repeats safe missing-target deletions before removing the entry. Never delete another session, service-worker/cache data, the launcher database, or the external file; never report success until the registry no longer targets the purged session.

- [ ] **Step 5: Write failing lifecycle UI tests**

Require close blockers, post-close backup controls, new-session summary, archived read-only badge, proof status, typed exact session name, second destructive confirmation, cancel path, and a completion receipt/report naming precisely what local data was removed and that the external backup remains.

- [ ] **Step 6: Run lifecycle UI tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- SessionLifecycleScreen`

Expected: FAIL because the lifecycle UI is not implemented.

- [ ] **Step 7: Implement, run, and commit**

```bash
npm test --workspace @cacurapalooza/domain -- sessionLifecycle
npm test --workspace @cacurapalooza/web -- purgeArchivedSession SessionLifecycleScreen sessionLifecycleIntegration
git add packages/domain apps/web/src/backup apps/web/src/operator apps/web/src/launcher/LauncherRegistry.ts apps/web/src/session/SessionRepository.ts apps/web/src/session/sessionLifecycleIntegration.test.ts
git commit -m "feat: enforce local session lifecycle"
```

### Task 8: Add operator, backup, and local-loss E2E gates

**Files:**
- Create: `apps/web/e2e/operator-console.spec.ts`
- Create: `apps/web/e2e/results.spec.ts`
- Create: `apps/web/e2e/backup-restore.spec.ts`
- Create: `apps/web/e2e/session-lifecycle.spec.ts`
- Create: `apps/web/e2e/local-loss.spec.ts`
- Modify: `apps/web/e2e/fixtures/testApp.ts`
- Modify: `apps/web/playwright.config.ts`

- [ ] **Step 1: Extend only the E2E-only public harness**

Add file-download capture, selected-file upload, browser-storage clearing, receipt inspection, and unique session creation through public services. Keep `VITE_APP_BUILD_ID=e2e-participant-build`; do not expose a production backdoor or write Dexie rows directly.

- [ ] **Step 2: Write failing operator journeys**

Cover PIN lock/unlock, seven category subsets including empty rejection, active-round pinning, emergency ending, pending-Legacy recovery, complete results and named votes, anonymous aggregates, warning at exactly 10 settled rounds, generation not external-storage claim, old-file verification not resetting warning, CSV download, close blockers, post-close generation, final-backup proof, restore matrices, new session, and exact-target purge.

- [ ] **Step 3: Write failing simulated-loss journey**

Generate backup through N, add later rounds N+1..M, clear all local runtime/registry/receipt/cache storage for that test context, reinstall the same artifact, restore the saved file, and prove exact recovery through N plus explicit documented loss of N+1..M. No test may imply recovery of unexported data.

- [ ] **Step 4: Run both iPad projects and verify failure**

```bash
npm run build:e2e --workspace @cacurapalooza/web
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit-portrait operator-console results backup-restore session-lifecycle local-loss
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit-landscape operator-console results backup-restore session-lifecycle local-loss
```

Expected: FAIL until the complete operator paths are integrated.

- [ ] **Step 5: Implement evidenced fixes and run all gates**

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run verify:bundle
npm run build:e2e --workspace @cacurapalooza/web
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit-portrait
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit-landscape
```

Expected: all commands exit 0.

- [ ] **Step 6: Commit**

```bash
git add apps/web/e2e apps/web/playwright.config.ts apps/web/src
git commit -m "test: verify operator backup and recovery flows"
```

### Phase 3 completion checkpoint

- [ ] `git status --short` contains no unintended changes.
- [ ] Root lint, typecheck, unit, production-build, and bundle-verification gates exit 0.
- [ ] Both iPad WebKit projects pass all participant and operator E2E suites.
- [ ] The console can leave only one category enabled and preserves active-round configuration.
- [ ] Results include cumulative named scores, named Ambos votes, and anonymous aggregates from replay.
- [ ] A generated JSON passes independent verification; a tampered, stale, open, prefix, or conflicting file fails the applicable gate.
- [ ] The reminder begins at exactly 10 settled rounds since generation and verification cannot clear it.
- [ ] Simulated total local loss recovers exactly through the latest exported backup and no further.
- [ ] Close/new/restore/purge operations are possible without developer tools and cannot delete the wrong session.
- [ ] No runtime data leaves the iPad unless the operator explicitly exports a file.
