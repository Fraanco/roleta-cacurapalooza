# Cacurapalooza v2 Foundation and Local Data Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the greenfield workspace, v2 content/contracts, deterministic decision primitives, append-only event journal, build-isolated IndexedDB persistence, launcher registry, and one reload-safe offline Prize round.

**Architecture:** Framework-free packages own schemas and decisions; the React client reaches durable state only through a transaction-owning coordinator. A frozen launcher registry selects one immutable build-specific database, preventing a future build from upgrading an older session's storage.

**Tech Stack:** npm workspaces, TypeScript, React, Vite, Zod, Dexie, Vitest, Testing Library, fake-indexeddb, ESLint, Prettier

---

## Chunk 1: Workspace, contracts, deterministic domain, and durable local shell

### Task 1: Bootstrap the workspace and quality gates

**Files:**
- Create: `package.json`
- Create: `package-lock.json`
- Create: `tsconfig.base.json`
- Create: `eslint.config.js`
- Create: `.prettierrc.json`
- Create: `.gitignore`
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/index.html`
- Create: `apps/web/src/main.tsx`
- Create: `apps/web/src/app/App.tsx`
- Test: `apps/web/src/app/App.test.tsx`
- Create: `apps/web/src/test/setup.ts`
- Create: `packages/contracts/package.json`
- Create: `packages/contracts/tsconfig.json`
- Create: `packages/contracts/src/index.ts`
- Create: `packages/content/package.json`
- Create: `packages/content/tsconfig.json`
- Create: `packages/content/src/index.ts`
- Create: `packages/domain/package.json`
- Create: `packages/domain/tsconfig.json`
- Create: `packages/domain/src/index.ts`

- [ ] **Step 1: Write the failing smoke test**

Create `apps/web/src/app/App.test.tsx` and require the accessible heading `Cacurapalooza` plus one `Começar` button.

- [ ] **Step 2: Install locked dependencies**

Run:

```bash
npm install -D typescript vite @vitejs/plugin-react vitest jsdom eslint @eslint/js typescript-eslint prettier @testing-library/react @testing-library/jest-dom @testing-library/user-event fake-indexeddb
npm install --workspace @cacurapalooza/contracts zod
npm install --workspace @cacurapalooza/content @cacurapalooza/contracts@* zod
npm install --workspace @cacurapalooza/domain @cacurapalooza/contracts@*
npm install --workspace @cacurapalooza/web @cacurapalooza/contracts@* @cacurapalooza/content@* @cacurapalooza/domain@* react react-dom zod dexie
npm install -D --workspace @cacurapalooza/web @types/react @types/react-dom
```

Add root scripts `lint`, `typecheck`, `test`, and `build` that fan out to every workspace.

- [ ] **Step 3: Run the smoke test and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- App.test.tsx`

Expected: FAIL because the app shell does not render the required controls.

- [ ] **Step 4: Implement the minimal typed shell**

Render only the heading and button. Configure Vitest with `jsdom`, shared setup, and deterministic test timezone. Enable TypeScript strict mode, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes`.

- [ ] **Step 5: Run all initial gates**

Run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Expected: all commands exit 0.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json tsconfig.base.json eslint.config.js .prettierrc.json .gitignore apps packages
git commit -m "chore: bootstrap cacurapalooza v2 workspace"
```

### Task 2: Define v2 contracts and validated content

**Files:**
- Create: `packages/contracts/src/identifiers.ts`
- Create: `packages/contracts/src/content.ts`
- Create: `packages/contracts/src/events.ts`
- Create: `packages/contracts/src/eventBatches.ts`
- Create: `packages/contracts/src/backup.ts`
- Create: `packages/contracts/src/session.ts`
- Test: `packages/contracts/src/contracts.test.ts`
- Create: `packages/content/src/party-content.json`
- Create: `packages/content/src/validateContent.ts`
- Test: `packages/content/src/validateContent.test.ts`
- Create: `packages/content/src/fixtures/valid-development-content.json`
- Create: `packages/content/src/fixtures/invalid-tribunal-content.json`
- Modify: `packages/contracts/src/index.ts`
- Modify: `packages/content/src/index.ts`

- [ ] **Step 1: Write failing contract tests**

Cover:

- Category IDs are exactly `quiz`, `mission`, and `instant_prize`.
- Objective questions accept only `franco`/`lustri` and one correct answer.
- Ambos questions have at least two options and reject an authored correct answer.
- App settings require Surprise probability 25 and first-vote cap 5.
- Event envelopes require safe integer sequence/transaction fields and known event types.
- A table drives one valid and invalid payload fixture for every normative §14.2 event; strict schemas reject missing/extra fields, wrong enums, unsafe counts, and forbidden IDs.
- Semantic batch validation accepts every required §14.2 atomic batch and rejects missing `surprise_quiz_decided`, split spin batches, points without earning answers, terminal Quiz without modifier resolution, premature Prize announcement, unpaired Legacy completion/suggestions, last-card refusal without abandonment, and terminal rounds with pending modifiers.
- Backup envelope requires `RFC8785-JCS`, `SHA-256`, payload, and uppercase 64-character checksum.
- Any `tribunal`, `jury`, `juri`, or `júri` category/collection/modifier fails validation.

- [ ] **Step 2: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/contracts -- contracts.test.ts`

Expected: FAIL because schemas do not exist.

- [ ] **Step 3: Implement focused Zod schemas**

Export inferred TypeScript types only from the contracts package. Keep content discriminated unions separate by objective Quiz, Ambos Quiz, Mission, Prize, Legacy, and Superprize. Reject unknown keys in persisted/exported structures.

- [ ] **Step 4: Write failing content tests**

Require stable unique IDs and at least `recentWindowSize + visibleCardCount` distinct eligible items in every live starting-card pool (seven when the window is five and cards are two), plus safety alternatives, valid recipients, resolved references, positive safe integer weights, solo-safe modifiers, no Tribunal/Júri artifacts, and exact event settings. Include a six-item fixture that fails with the calculated minimum in its error. The development fixture may use fictional placeholders but must declare `contentStatus:"development"`.

- [ ] **Step 5: Implement validation and seed development content**

Use the real event palette/copy shape but fictional Quiz facts. With the default recent window of five, add at least seven distinct eligible items to every starting-card pool: seven objective questions per birthday person, seven Ambos questions, seven Missions, and seven Prizes. Add one Legacy seed, at least seven Legacy suggestions, and one solo-safe modifier per category.

- [ ] **Step 6: Run contract/content tests**

Run:

```bash
npm test --workspace @cacurapalooza/contracts
npm test --workspace @cacurapalooza/content
```

Expected: PASS; invalid Tribunal fixture is rejected with a path-specific message.

- [ ] **Step 7: Commit**

```bash
git add packages/contracts packages/content
git commit -m "feat: define cacurapalooza v2 contracts and content"
```

### Task 3: Implement deterministic primitives

**Files:**
- Create: `packages/domain/src/random/integerDraw.ts`
- Create: `packages/domain/src/category/selectCategory.ts`
- Create: `packages/domain/src/cascade/selectUpgrade.ts`
- Create: `packages/domain/src/content/selectOffer.ts`
- Create: `packages/domain/src/identity/normalizeNickname.ts`
- Create: `packages/domain/src/quiz/derivePercentages.ts`
- Create: `packages/domain/src/quiz/evaluateBothVote.ts`
- Create: `packages/domain/src/surprise/decideSurprise.ts`
- Test: `packages/domain/src/random/integerDraw.test.ts`
- Test: `packages/domain/src/category/selectCategory.test.ts`
- Test: `packages/domain/src/identity/normalizeNickname.test.ts`
- Test: `packages/domain/src/quiz/derivePercentages.test.ts`
- Test: `packages/domain/src/surprise/decideSurprise.test.ts`
- Modify: `packages/domain/src/index.ts`

- [ ] **Step 1: Write failing boundary tests**

Test every cumulative category boundary, single-category draw 0, Superprize probability 0/8/20, offer uniqueness, deterministic oldest-first relaxation, exclusion of disabled dependencies, and the “maximum twice consecutively” rule whenever another enabled category has positive weight. Verify three consecutive outcomes only in single-category mode.

- [ ] **Step 2: Write failing identity/percentage tests**

Use fixtures for NFC, leading/trailing Unicode White_Space, internal whitespace collapse, `toLocaleLowerCase('pt-BR')`, preserved accents/punctuation, anonymous input, largest-remainder percentages totaling 100, tied leaders, and first vote 100%.

Example:

```ts
expect(normalizeNickname('  FRANCO\u00a0  LIMA  ')).toEqual({
  displayName: 'FRANCO LIMA',
  nicknameKey: 'franco lima',
})
expect(derivePercentages({ franco: 1, lustri: 1, ambos: 1 })).toEqual({
  franco: 34,
  lustri: 33,
  ambos: 33,
})
```

- [ ] **Step 3: Write failing Surprise tests**

Test first participation, prior settled completed/abandoned rounds, Quiz disabled, prior Surprise exclusion, integer trigger draws 24/25, 50/50 checkpoint boundary, max one decision, and reserved question output.

- [ ] **Step 4: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- random category identity percentages surprise`

Expected: FAIL on missing modules.

- [ ] **Step 5: Implement pure functions with injected draws**

No module may call `Math.random`, `Date.now`, or browser APIs. Inputs include integer draws and prior projections; outputs contain decisions and eligibility digests.

- [ ] **Step 6: Run and commit**

```bash
npm test --workspace @cacurapalooza/domain
git add packages/domain
git commit -m "feat: add deterministic cacurapalooza decisions"
```

### Task 4: Implement the immutable event journal and coordinator

**Files:**
- Create: `apps/web/src/db/CacurapaloozaDatabase.ts`
- Create: `apps/web/src/db/runtimeDatabaseName.ts`
- Create: `apps/web/src/journal/EventJournal.ts`
- Create: `apps/web/src/journal/replaySession.ts`
- Create: `apps/web/src/journal/validateTransaction.ts`
- Create: `apps/web/src/journal/validateSemanticBatch.ts`
- Create: `apps/web/src/domain/DomainCoordinator.ts`
- Create: `apps/web/src/domain/commandSchemas.ts`
- Test: `apps/web/src/journal/EventJournal.test.ts`
- Test: `apps/web/src/journal/replaySession.test.ts`
- Test: `apps/web/src/journal/validateSemanticBatch.test.ts`
- Test: `apps/web/src/domain/DomainCoordinator.test.ts`

- [ ] **Step 1: Write failing atomicity/idempotency tests**

Using fake IndexedDB, test sequence allocation, transaction indexes/sizes, duplicate `commandId` no-op, gap/incomplete transaction rejection, projection rollback at each injected write failure, and byte-identical source events after replay.

Add stateful fixtures that supply the reconstructed pre-state and reject: a point without the immediately related earning event, a duplicate point for an already-scored answer, last-card abandonment while any card remains, a terminal round with pending modifier, stale category revision, and a decision that reuses the reserved Surprise question. Accept the exact corresponding legal batches.

- [ ] **Step 2: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- EventJournal DomainCoordinator replaySession validateSemanticBatch`

Expected: FAIL because persistence does not exist.

- [ ] **Step 3: Implement one transaction owner**

`DomainCoordinator` loads projection, calls a pure decider, runs both strict structural validation and `validateSemanticBatch(preState, batch)`, and asks `EventJournal` to allocate sequences/append/update projections in one Dexie transaction. `EventJournal.append` requires the validated pre-state checksum and rechecks it inside the write transaction. UI code receives only committed semantic state.

- [ ] **Step 4: Implement strict replay**

Replay validates envelopes and complete contiguous transactions, then invokes the same stateful semantic validator against the projection reconstructed immediately before each transaction. Unknown event/schema versions block rather than coerce. Projection repair deletes/rebuilds projections only; journal bytes remain unchanged.

- [ ] **Step 5: Run and commit**

```bash
npm test --workspace @cacurapalooza/web -- EventJournal DomainCoordinator replaySession validateSemanticBatch
git add apps/web/src/db apps/web/src/journal apps/web/src/domain
git commit -m "feat: add atomic local event journal"
```

### Task 5: Add the frozen launcher registry and writer lease

**Files:**
- Create: `apps/web/src/launcher/LauncherRegistry.ts`
- Create: `apps/web/src/launcher/resolveBuildTarget.ts`
- Create: `apps/web/src/launcher/importHandoff.ts`
- Create: `apps/web/src/session/WriterLeaseRepository.ts`
- Create: `apps/web/src/session/SessionRepository.ts`
- Create: `packages/domain/src/session/startSession.ts`
- Modify: `packages/domain/src/index.ts`
- Test: `apps/web/src/launcher/LauncherRegistry.test.ts`
- Test: `apps/web/src/launcher/resolveBuildTarget.test.ts`
- Test: `apps/web/src/session/WriterLeaseRepository.test.ts`
- Test: `apps/web/src/session/SessionRepository.test.ts`
- Test: `apps/web/src/session/sessionBootstrapIntegration.test.ts`

- [ ] **Step 1: Write failing isolation tests**

Assert registry database name/version/stores are frozen, runtime name is exactly `cacurapalooza-runtime-{appBuildId}`, newer builds never request a version upgrade on an older runtime name, and compare-and-swap rejects a stale active pointer.

Also test that `startSession` first decides a strict revision-1 `party_session_started` batch from validated content/configuration. A new session writes and replay-verifies that externally decided batch in its runtime database, then CAS-registers, then leases it. Reload begins at the frozen registry pointer and opens that exact database. A secondary/stale context can read but every coordinator write fails without allocating a sequence.

- [ ] **Step 2: Write failing lease tests**

With an injected clock, cover 5-second heartbeat, 15-second expiry, second context read-only, confirmed expired takeover, and replay before first takeover write.

- [ ] **Step 3: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- LauncherRegistry resolveBuildTarget WriterLease SessionRepository sessionBootstrapIntegration`

Expected: FAIL on missing registry/lease.

- [ ] **Step 4: Implement registry and lease**

Registry stores only session/build/database/lifecycle pointers and versioned handoff blobs. Runtime session/journal data stays out. Any migration creates a new build-isolated staging database and switches the pointer only after verification. `SessionRepository.bootstrap` accepts only the validated batch returned by the Phase-1 `startSession` decider; it never invents domain events.

Add one `SessionRepository.bootstrap` orchestration path with this strict order: create runtime DB, write/replay-verify revision-1 session, CAS the launcher pointer, acquire the lease, then expose a writable coordinator. Every command asks the lease repository to assert current ownership inside its transaction boundary.

- [ ] **Step 5: Run and commit**

```bash
npm test --workspace @cacurapalooza/web -- LauncherRegistry resolveBuildTarget WriterLease SessionRepository sessionBootstrapIntegration
git add apps/web/src/launcher apps/web/src/session packages/domain/src/session/startSession.ts packages/domain/src/index.ts
git commit -m "feat: isolate sessions by immutable app build"
```

### Task 6: Implement session/configuration and one durable Prize round

**Files:**
- Create: `packages/domain/src/configuration/changeAvailability.ts`
- Create: `packages/domain/src/round/startRound.ts`
- Create: `packages/domain/src/round/completeSpin.ts`
- Create: `packages/domain/src/round/presentCards.ts`
- Create: `packages/domain/src/round/selectPrizeCard.ts`
- Create: `packages/domain/src/round/resolvePrize.ts`
- Modify: `packages/domain/src/index.ts`
- Test: `packages/domain/src/round/prizeRound.test.ts`
- Create: `apps/web/src/app/screens/InvitationScreen.tsx`
- Create: `apps/web/src/app/screens/IdentificationScreen.tsx`
- Create: `apps/web/src/app/screens/LocalPrizeDemo.tsx`
- Test: `apps/web/src/app/screens/LocalPrizeDemo.test.tsx`
- Test: `apps/web/src/app/screens/LocalPrizeDemo.integration.test.tsx`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing domain flow tests**

Cover session sequence 1, revision-1 three-category configuration, empty-set rejection, next-round-only configuration, atomic round start + Surprise decision, spin batch, and `cards_presented` containing two distinct Prize IDs plus the active Legacy ID and eligibility digest. Assert Prize selection commits `card_selected` + `instant_prize_revealed` without announcement/resolution; accept/equivalent commits announcement plus modifier completion/substitution; and refusing both Prize cards retains the modifier and leaves the unrefused Legacy card selectable. All-cards refusal/abandonment is explicitly deferred to Phase 2, after `legacy_refused` exists.

- [ ] **Step 2: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- prizeRound.test.ts`

Expected: FAIL on missing session/round decisions.

- [ ] **Step 3: Implement pure decisions and coordinator commands**

Use injected UUID/clock/draw values. Even the demo uses the complete v2 event payloads; no shortcut store is allowed.

- [ ] **Step 4: Write failing reload UI test**

Start anonymously, complete a deterministic Prize spin, reload after card reveal, and verify the exact Prize/equivalent returns without reroll. Accept, reload, and verify Prize celebration from `instant_prize_announced` plus optional modifier resolution while no `round_completed` exists. Then press Finish, assert a separate `round_completed` command/event, reload, and verify Idle.

In the integration test, bootstrap through `SessionRepository`, reload through the launcher pointer, acquire/heartbeat the writer lease, and run the Prize flow through the real coordinator. Open a second repository context and prove its attempted accept/refuse command is rejected with no sequence/projection change.

- [ ] **Step 5: Implement the minimal touch shell**

Keep visuals intentionally basic in Phase 1 but accessible. Every transition awaits the durable command result.

- [ ] **Step 6: Run the phase gate**

Run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Expected: all commands exit 0; the Prize demo survives reload from IndexedDB.

- [ ] **Step 7: Commit**

```bash
git add packages/domain apps/web/src
git commit -m "feat: complete durable local prize round"
```

### Phase 1 completion checkpoint

- [ ] `git status --short` has no unintended changes.
- [ ] All root gates exit 0.
- [ ] No `tribunal`, `jury`, Worker, D1, R2, API, token, or sync-outbox runtime module exists.
- [ ] One Prize round persists, reloads, and replays from the build-isolated journal.
- [ ] Frozen launcher registry and writer lease tests pass.
- [ ] Development content is clearly blocked from production release by `contentStatus`.
