# Cacurapalooza Operator, Results, and Export Implementation Plan

> **Superseded:** Do not execute this plan. It was replaced by `docs/superpowers/plans/2026-07-31-cacurapalooza-v2-roadmap.md` and its four v2 phase plans.

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the protected facilitator console, runtime minigame controls, operational recovery, private results, complete exports, and verified local session lifecycle.

**Architecture:** Operator screens issue the same durable commands as participant flows and cannot bypass the coordinator. Read models derive entirely from replayed interaction/private records. Export and closure operate through explicit ports so development can verify locally while real-party sealing remains blocked until the cloud adapter in Phase 4.

**Tech Stack:** React, TypeScript, Dexie, Web Crypto, Zod, Vitest, Testing Library, Playwright WebKit.

---

## Chunk 1: Facilitator operations and auditable local data

**Depends on:** `docs/superpowers/plans/2026-07-30-cacurapalooza-02-participant-experience.md`

**Specification:** `docs/superpowers/specs/2026-07-30-cacurapalooza-webapp-design.md`

### Planned file structure

- `apps/web/src/operator/shell/`: protected entry, unlock, navigation, and session status.
- `apps/web/src/operator/categories/`: runtime category editor and exact-weight preview.
- `apps/web/src/operator/recovery/`: active-round and Legacy recovery commands.
- `apps/web/src/operator/results/`: read-only aggregate/history views.
- `apps/web/src/export/`: versioned export models, JSON/CSV generation, checksums, and import verification.
- `apps/web/src/session/`: close/archive/new/purge orchestration through explicit ports.
- `packages/domain/src/results/`: pure projections from interaction/private records.
- `packages/domain/src/session/`: pure lifecycle decisions.

### Task 1: Build the protected operator shell

**Files:**
- Create: `apps/web/src/operator/shell/OperatorEntry.tsx`
- Create: `apps/web/src/operator/shell/OperatorUnlock.tsx`
- Create: `apps/web/src/operator/shell/OperatorLayout.tsx`
- Create: `apps/web/src/operator/shell/OperatorNavigation.tsx`
- Create: `apps/web/src/operator/shell/SessionStatusStrip.tsx`
- Create: `apps/web/src/operator/shell/operatorRoutes.ts`
- Test: `apps/web/src/operator/shell/OperatorShell.test.tsx`
- Modify: `apps/web/src/operator/OperatorPinService.ts`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing access-control tests**

Test hidden entry by a deliberate three-second logo press, PIN challenge, wrong PIN, correct PIN, unlock expiry, emergency re-lock, participant back-navigation isolation, and inaccessible operator routes without unlock.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- OperatorShell.test.tsx`

Expected: FAIL because the operator shell/routes do not exist.

- [ ] **Step 3: Implement protected routing and shell**

`App.tsx` owns only participant/operator mode selection. The operator shell receives materialized state and command ports; it never reads raw Dexie tables directly. The status strip shows open/development/closing/sealed/read-only state, writer lease, local persistence, content version, and event/private sync placeholders.

- [ ] **Step 4: Run shell tests and verify pass**

Run: `npm test --workspace @cacurapalooza/web -- OperatorShell.test.tsx`

Expected: PASS; direct navigation without a live unlock returns to the PIN challenge.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/operator apps/web/src/app/App.tsx
git commit -m "feat: add protected operator shell"
```

### Task 2: Implement facilitator minigame controls

**Files:**
- Create: `apps/web/src/operator/categories/CategoryAvailabilityPanel.tsx`
- Create: `apps/web/src/operator/categories/CategoryWeightPreview.tsx`
- Create: `apps/web/src/operator/categories/CategorySaveConfirmation.tsx`
- Test: `apps/web/src/operator/categories/CategoryAvailabilityPanel.test.tsx`
- Test: `apps/web/src/operator/categories/categoryAvailability.integration.test.ts`
- Create: `apps/web/e2e/operator-categories.spec.ts`
- Modify: `apps/web/src/operator/shell/operatorRoutes.ts`

- [ ] **Step 1: Write failing component tests**

Test four labeled toggles, final-toggle protection, explicit Save, unchanged-set no-op, canonical order, exact integer ratios/ranges, one-decimal display-only percentages, dependency consequences, category-specific validation errors, and explicit single-category confirmation.

```tsx
it('allows only Quiz while keeping Legacy outside the toggles', async () => {
  renderPanel(allEnabledRevision1)
  await user.click(screen.getByRole('switch', { name: /missão/i }))
  await user.click(screen.getByRole('switch', { name: /tribunal/i }))
  await user.click(screen.getByRole('switch', { name: /prêmio/i }))
  expect(screen.getByRole('switch', { name: /quiz/i })).toBeDisabled()
  expect(screen.getByText(/desafio legado continua disponível/i)).toBeVisible()
})
```

- [ ] **Step 2: Run component tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- CategoryAvailabilityPanel.test.tsx`

Expected: FAIL because the category editor does not exist.

- [ ] **Step 3: Implement the editor**

Load current revision/set through a query port and save through `DomainCoordinator`. Never derive selection with rounded percentages. Disable Save for an unchanged canonical set; reject stale revision by reloading state and showing a conflict message.

- [ ] **Step 4: Write failing integration tests**

For all 15 non-empty subsets, verify one durable `category_availability_changed` event, exactly-one revision increment, current round pin unchanged at every durable state, next round uses the new revision, disabled content never appears indirectly, and history/results remain unchanged.

- [ ] **Step 5: Run integration tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- categoryAvailability.integration.test.ts`

Expected: FAIL until UI commands are wired through the coordinator and projection subscription.

- [ ] **Step 6: Wire coordinator/projection updates**

Allow save only for an open writable session. Closing, sealed/archived, secondary read-only, and restored read-only states reject without an event or checksum change.

- [ ] **Step 7: Add and run iPad E2E**

The facilitator opens the panel, leaves each category as sole enabled in turn, starts a round, confirms the wheel repeats only that label, and sees the Legacy card. Change configuration during a round and verify only the next round changes.

Run: `npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit --grep "operator category"`

Expected: PASS for all sole-category and active-round cases.

- [ ] **Step 8: Commit**

```bash
git add apps/web/src/operator/categories apps/web/src/operator/shell/operatorRoutes.ts apps/web/e2e/operator-categories.spec.ts
git commit -m "feat: add facilitator minigame controls"
```

### Task 3: Add operational recovery and Legacy moderation

**Files:**
- Create: `apps/web/src/operator/recovery/ActiveRoundRecovery.tsx`
- Create: `apps/web/src/operator/recovery/LegacyModeration.tsx`
- Create: `apps/web/src/operator/recovery/SuccessorRecovery.tsx`
- Create: `apps/web/src/operator/recovery/QuarantineSummary.tsx`
- Test: `apps/web/src/operator/recovery/ActiveRoundRecovery.test.tsx`
- Test: `apps/web/src/operator/recovery/LegacyModeration.test.tsx`
- Test: `apps/web/src/operator/recovery/recoveryCommands.integration.test.ts`
- Modify: `apps/web/src/operator/shell/operatorRoutes.ts`

- [ ] **Step 1: Write failing recovery UI tests**

Cover active-round inspection, emergency end with reason, impossible/inappropriate Legacy replacement only from Idle, rejection while referenced, participant-abandoned successor pending, safe system successor, local/quarantined counts, and destructive-action confirmations.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- ActiveRoundRecovery LegacyModeration`

Expected: FAIL because recovery screens do not exist.

- [ ] **Step 3: Implement recovery screens**

Every action re-verifies the PIN and issues a domain command. `LEGACY_SUCCESSOR_PENDING` cannot exit without activating a safe suggestion. Quarantine is read-only in this phase; Phase 4 adds network retry/token rotation.

- [ ] **Step 4: Write failing integration tests**

Inject reload and write failure at each command. Assert no partial Legacy replacement, exact prior/next state, logged reason codes, pending Tribunal cleanup where required, and new-round blocking during successor recovery.

- [ ] **Step 5: Run integration tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- recoveryCommands.integration`

Expected: FAIL because recovery commands are not wired to the coordinator/replay path.

- [ ] **Step 6: Wire recovery commands**

Use only public coordinator commands and existing strict event validation; persist reason codes in the same transaction as projection/outbox changes.

- [ ] **Step 7: Run recovery tests**

Run:

```bash
npm test --workspace @cacurapalooza/web -- recoveryCommands.integration
npm test --workspace @cacurapalooza/web -- ActiveRoundRecovery LegacyModeration
```

Expected: PASS for all recovery and reload paths.

- [ ] **Step 8: Commit**

```bash
git add apps/web/src/operator/recovery apps/web/src/operator/shell/operatorRoutes.ts
git commit -m "feat: add operator recovery controls"
```

### Task 4: Build replay-derived results

**Files:**
- Create: `packages/domain/src/results/projectParticipation.ts`
- Create: `packages/domain/src/results/projectQuiz.ts`
- Create: `packages/domain/src/results/projectMissions.ts`
- Create: `packages/domain/src/results/projectTribunal.ts`
- Create: `packages/domain/src/results/projectLegacy.ts`
- Create: `packages/domain/src/results/projectRewards.ts`
- Create: `packages/domain/src/results/projectCoverage.ts`
- Create: `packages/domain/src/results/projectConfigurations.ts`
- Create: `packages/domain/src/results/materializeResults.ts`
- Test: `packages/domain/src/results/materializeResults.test.ts`
- Modify: `packages/domain/src/index.ts`
- Create: `apps/web/src/operator/results/ResultsOverview.tsx`
- Create: `apps/web/src/operator/results/QuizResults.tsx`
- Create: `apps/web/src/operator/results/TribunalResults.tsx`
- Create: `apps/web/src/operator/results/MissionResults.tsx`
- Create: `apps/web/src/operator/results/LegacyTimeline.tsx`
- Create: `apps/web/src/operator/results/CoverageResults.tsx`
- Test: `apps/web/src/operator/results/Results.test.tsx`
- Modify: `apps/web/src/operator/shell/operatorRoutes.ts`

- [ ] **Step 1: Write failing projection tests**

Replay a fixture containing anonymous/nicknamed rounds, all categories, refusals, substitutions, operator confirmations, Superprizes, multiple category revisions, Legacy succession, and private votes. Assert every Section 14.1 result, including “unavailable while disabled” versus “eligible but never offered.”

- [ ] **Step 2: Run domain tests and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- materializeResults.test.ts`

Expected: FAIL because result projectors do not exist.

- [ ] **Step 3: Implement focused projectors**

Each file owns one read model. `materializeResults` composes them but does not reimplement logic. Tribunal receives aggregate/private inputs separately and exposes no raw vote or participant join.

- [ ] **Step 4: Run projection tests and verify pass**

Run: `npm test --workspace @cacurapalooza/domain -- materializeResults.test.ts`

Expected: PASS from a clean replay with fixed checksums.

- [ ] **Step 5: Write failing protected-results UI tests**

Test no Tribunal partial result in participant mode, PIN-only results access, secret aggregates, configuration revision per round, content coverage labels, empty states, and readable tables in both iPad orientations.

- [ ] **Step 6: Run results UI tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- Results.test.tsx`

Expected: FAIL because result screens are not implemented.

- [ ] **Step 7: Implement focused results screens**

Render summaries and drill-downs from the materialized result only. Keep raw private records unavailable to React components.

- [ ] **Step 8: Run and commit**

Run: `npm test --workspace @cacurapalooza/web -- Results.test.tsx`

Expected: PASS.

```bash
git add packages/domain/src/results packages/domain/src/index.ts apps/web/src/operator/results apps/web/src/operator/shell/operatorRoutes.ts
git commit -m "feat: add protected party results"
```

### Task 5: Implement versioned JSON and CSV exports

**Files:**
- Create: `apps/web/src/export/exportSchema.ts`
- Create: `apps/web/src/export/canonicalExport.ts`
- Create: `apps/web/src/export/createJsonExport.ts`
- Create: `apps/web/src/export/createCsvExports.ts`
- Create: `apps/web/src/export/shufflePrivateVotes.ts`
- Create: `apps/web/src/export/downloadExports.ts`
- Create: `apps/web/src/export/verifyImportedExport.ts`
- Test: `apps/web/src/export/createJsonExport.test.ts`
- Test: `apps/web/src/export/createCsvExports.test.ts`
- Test: `apps/web/src/export/verifyImportedExport.test.ts`
- Create: `apps/web/src/operator/results/ExportPanel.tsx`
- Test: `apps/web/src/operator/results/ExportPanel.test.tsx`

- [ ] **Step 1: Write failing JSON/privacy tests**

Require schema/build/content versions, immutable build URL, snapshot/digest, ordered event transactions, current private state, shuffled raw votes, results, Legacy state, category revisions/ranges/excluded modifiers, sync/quarantine summary, and checksums. Assert raw votes have no forbidden fields. Inject two deterministic `RandomSource` sequences that produce known different vote permutations; separately assert production export wiring supplies `CryptoRandomSource`, without relying on two random shuffles happening to differ.

- [ ] **Step 2: Run JSON tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- createJsonExport.test.ts`

Expected: FAIL because export generation does not exist.

- [ ] **Step 3: Implement JSON export and canonical checksums**

Use `CryptoRandomSource` for Fisher–Yates vote shuffling. Compute checksums over the exact exported representation and include a manifest checksum. Never mutate stored order.

- [ ] **Step 4: Write failing CSV tests**

Require separate UTF-8 BOM CSV files for rounds, Quiz, Tribunal aggregates, missions, Legacy, rewards/Superprizes, and category-configuration changes. Test RFC 4180 quoting for commas, quotes, CR/LF, accents, and formula-injection prefixes.

- [ ] **Step 5: Run CSV tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- createCsvExports.test.ts`

Expected: FAIL because CSV serializers do not exist.

- [ ] **Step 6: Implement CSV exports**

Prefix cells beginning with `=`, `+`, `-`, or `@` with a single quote. CSV never includes raw votes or private pending state.

- [ ] **Step 7: Write failing import-verification tests**

Test changed checksum, missing transaction member, sequence gap, changed content snapshot, changed vote, incompatible schema, and exact successful rebuild of projections.

- [ ] **Step 8: Run import-verification tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- verifyImportedExport.test.ts`

Expected: FAIL because strict re-import verification is not implemented.

- [ ] **Step 9: Implement verification and download UI**

Use a file picker/input, parse with strict Zod schemas, verify before import, and display a durable proof result. A browser download notification alone is never proof.

- [ ] **Step 10: Run and commit**

Run:

```bash
npm test --workspace @cacurapalooza/web -- createJsonExport createCsvExports verifyImportedExport ExportPanel
npm run typecheck
```

Expected: PASS for privacy, quoting, tamper detection, and exact re-import.

```bash
git add apps/web/src/export apps/web/src/operator/results
git commit -m "feat: add auditable party exports"
```

### Task 6: Implement close, archive, new session, and verified local purge

**Files:**
- Create: `packages/domain/src/session/decideSessionLifecycle.ts`
- Test: `packages/domain/src/session/decideSessionLifecycle.test.ts`
- Modify: `packages/domain/src/projections/replaySession.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `apps/web/src/db/CacurapaloozaDatabase.ts`
- Modify: `apps/web/src/db/schema.ts`
- Modify: `apps/web/src/db/validateEventRecord.ts`
- Modify: `apps/web/src/domain/DomainCoordinator.ts`
- Create: `apps/web/src/session/SessionClosurePort.ts`
- Create: `apps/web/src/session/DevelopmentClosureAdapter.ts`
- Create: `apps/web/src/session/SessionLifecycleService.ts`
- Create: `apps/web/src/session/backupProofRepository.ts`
- Test: `apps/web/src/session/SessionLifecycleService.test.ts`
- Test: `apps/web/src/session/backupProofRepository.test.ts`
- Create: `apps/web/src/operator/recovery/SessionLifecyclePanel.tsx`
- Test: `apps/web/src/operator/recovery/SessionLifecyclePanel.test.tsx`

- [ ] **Step 1: Write failing lifecycle domain tests**

Cover no active round/successor pending, final counts/digest, no post-close commands, archived-session selection, and development-only new-session creation. A new development session gets a new ID, sequence 1, revision-1 all-enabled configuration, pinned content snapshot/digest, seed Legacy, fresh writer lease/projections, empty target-none outboxes, and required PIN setup; it gets no cloud token or recovery secret. Real sessions require zero pending/quarantined cloud records and transition `open→closing→sealed` only through the future cloud acknowledgment port. Development sessions may transition `open→development_locally_sealed` only when every journal/private record has one matching `transportTarget:"none"` outbox row and none are quarantined.

- [ ] **Step 2: Run domain tests and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- decideSessionLifecycle.test.ts`

Expected: FAIL because lifecycle decisions do not exist.

- [ ] **Step 3: Implement lifecycle decisions/replay**

Keep cloud acknowledgment/sealing behind `SessionClosurePort`. A development close appends `party_session_closed` with a `transportTarget:"none"` outbox row and enters `development_locally_sealed`; it never marks any row cloud-acknowledged. A real-party close returns `CLOUD_CLOSURE_UNAVAILABLE` until Phase 4 supplies the adapter.

- [ ] **Step 4: Write failing service/purge tests**

Test atomic close-event/projection/outbox commit, strict `party_session_closed` runtime validation, injected close failure, reload of locally sealed state, rejection of every post-close command, final sealed JSON export, durable proof keyed by session ID + export digest + final event checksum, typed session name, second destructive confirmation, selected-session-only deletion, and refusal to purge cloud-targeted, quarantined, or unverified sessions.

- [ ] **Step 5: Run service/proof tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- SessionLifecycleService backupProofRepository`

Expected: FAIL because close is not coordinated durably and proof storage does not exist.

- [ ] **Step 6: Implement lifecycle transaction, proof repository, and panel**

Extend `DomainCoordinator` and strict event validation for atomic close. Add a Dexie migration that marks preexisting outbox rows as `transportTarget:"none"` only when their session manifest is explicitly `development`; missing targets on real sessions are rejected, never inferred. The required development sequence is: commit close and local seal; export the final sealed dataset including all target-none rows; re-import/verify it; persist proof against that exact final digest/checksum; then permit purge. Purge may delete only that selected development session and its target-none rows. It never acknowledges/deletes cloud-targeted intent and never deletes cloud data. New-session UI creates only the development state enumerated in Step 1; requesting real-party creation returns `CLOUD_SESSION_CREATION_UNAVAILABLE` until Phase 4.

- [ ] **Step 7: Run lifecycle tests**

Run:

```bash
npm test --workspace @cacurapalooza/domain -- decideSessionLifecycle
npm test --workspace @cacurapalooza/web -- SessionLifecycle
```

Expected: PASS; proof survives reload, covers the final close event, development target-none rows are never called acknowledged, and real-party close remains explicitly blocked.

- [ ] **Step 8: Commit**

```bash
git add packages/domain/src/session packages/domain/src/projections packages/domain/src/index.ts apps/web/src/session apps/web/src/operator/recovery apps/web/src/domain/DomainCoordinator.ts apps/web/src/db
git commit -m "feat: add verified local session lifecycle"
```

### Task 7: Add operator iPad acceptance tests

**Files:**
- Create: `apps/web/e2e/operator-access.spec.ts`
- Create: `apps/web/e2e/operator-recovery.spec.ts`
- Create: `apps/web/e2e/operator-results-export.spec.ts`
- Create: `apps/web/e2e/operator-session-lifecycle.spec.ts`
- Modify: `apps/web/src/test/testHarness.ts`

- [ ] **Step 1: Write failing end-to-end journeys**

Cover locked/direct-route access, PIN expiry, category changes, active-round recovery, Legacy moderation, private Tribunal results, all result views, JSON/CSV download, successful/tampered re-import, development close/new/purge, and real-party close blocked without cloud.

- [ ] **Step 2: Run E2E and verify failure**

Run: `npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit --grep "operator"`

Expected: FAIL on missing test fixtures or incomplete operator routing.

- [ ] **Step 3: Add deterministic operator fixtures**

Extend the existing test-mode-only harness to seed through public coordinator/session APIs. Include multi-revision events and privacy-separated Tribunal records; do not insert raw Dexie rows from Playwright. The production-bundle guard must continue proving `__CACURA_TEST__` is absent.

- [ ] **Step 4: Run the Phase 3 gate**

Run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run verify:bundle --workspace @cacurapalooza/web
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit
```

Expected: every command exits 0 and participant plus operator suites remain green.

- [ ] **Step 5: Commit**

```bash
git add apps/web/e2e apps/web/src/test/testHarness.ts
git commit -m "test: add operator acceptance journeys"
```

### Phase 3 completion checkpoint

- [ ] Rebuild, then use the Phase 2 two-terminal Vite preview + ephemeral `cloudflared` HTTPS procedure so Safari installs the current bundle rather than a stale PWA.
- [ ] On the actual iPad, unlock/re-lock the operator shell and verify participant back-navigation cannot reveal it.
- [ ] Leave each category as the sole enabled minigame, complete a round, and confirm Legacy remains available and previous histories remain visible.
- [ ] Locally seal a development session, export the resulting final JSON and every CSV, select that exact final JSON for re-import, and record the persisted session/export/checksum proof.
- [ ] Purge that development session only after final proof; create a new development session and verify its new ID, sequence 1, revision 1, pinned content, seed Legacy, fresh lease/projections, empty target-none outboxes, and PIN setup—with no cloud credentials.
- [ ] Attempt real-party session creation and verify the explicit `CLOUD_SESSION_CREATION_UNAVAILABLE` result.
- [ ] Run `npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit --grep "operator"`; expect all operator journeys to pass.
- [ ] Run `git status --short`; expect no output after the final task commit.
- [ ] Proceed to `2026-07-30-cacurapalooza-04-cloud-sync-recovery-release.md`.
