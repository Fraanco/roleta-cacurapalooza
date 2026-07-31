# Cacurapalooza Foundation and Domain Implementation Plan

> **Superseded:** Do not execute this plan. It was replaced by `docs/superpowers/plans/2026-07-31-cacurapalooza-v2-roadmap.md` and its four v2 phase plans.

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the greenfield workspace, validated content contract, deterministic game domain, atomic IndexedDB journal, and a minimal local participant shell.

**Architecture:** Domain decisions live in framework-free TypeScript packages. The React client calls them only through a transaction-owning coordinator backed by Dexie, so visual state never outruns durable state. This phase proves one deterministic local demo round and leaves category UI, full activities, and cloud transport to later plans.

**Tech Stack:** npm workspaces, TypeScript, React, Vite, Zod, Dexie, Vitest, Testing Library, fake-indexeddb, Playwright.

---

## Chunk 1: Foundation, deterministic domain, and local durability

**Specification:** `docs/superpowers/specs/2026-07-30-cacurapalooza-webapp-design.md`

### Planned file structure

- `package.json`: workspace scripts and engine requirements.
- `tsconfig.base.json`: strict shared TypeScript settings.
- `eslint.config.js`: shared lint rules.
- `packages/contracts/src/`: event, content, command, and projection types only.
- `packages/content/src/`: schema validation and the versioned party content document.
- `packages/domain/src/`: pure configuration, cascade, round, replay, and validation decisions.
- `apps/web/src/db/`: Dexie schema and repositories.
- `apps/web/src/domain/`: transaction coordinator and client adapters.
- `apps/web/src/app/`: React shell and route-level screens.
- `apps/web/e2e/`: browser acceptance tests.

### Task 1: Scaffold the workspace and verification commands

**Files:**
- Create: `package.json`
- Create: `package-lock.json`
- Create: `tsconfig.base.json`
- Create: `eslint.config.js`
- Create: `.editorconfig`
- Create: `apps/web/package.json`
- Create: `apps/web/index.html`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/vitest.config.ts`
- Create: `apps/web/playwright.config.ts`
- Create: `apps/web/src/main.tsx`
- Create: `apps/web/src/vite-env.d.ts`
- Create: `packages/contracts/package.json`
- Create: `packages/contracts/tsconfig.json`
- Create: `packages/contracts/src/index.ts`
- Create: `packages/content/package.json`
- Create: `packages/content/tsconfig.json`
- Create: `packages/content/vitest.config.ts`
- Create: `packages/content/src/index.ts`
- Create: `packages/domain/package.json`
- Create: `packages/domain/tsconfig.json`
- Create: `packages/domain/vitest.config.ts`
- Create: `packages/domain/src/index.ts`

- [ ] **Step 1: Add the root workspace scripts**

```json
{
  "private": true,
  "engines": { "node": ">=22.12" },
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "build": "npm run build --workspaces --if-present",
    "typecheck": "npm run typecheck --workspaces --if-present",
    "test": "npm run test --workspaces --if-present",
    "lint": "eslint .",
    "e2e": "npm run e2e --workspace @cacurapalooza/web"
  }
}
```

- [ ] **Step 2: Configure exact package names, dependency edges, and scripts**

Use these workspace names and references, declaring internal dependencies with version `"*"` in each consuming `package.json` so npm links the local workspace:

- `@cacurapalooza/contracts`: no runtime workspace dependency.
- `@cacurapalooza/content`: depends on `@cacurapalooza/contracts`.
- `@cacurapalooza/domain`: depends on `@cacurapalooza/contracts` and `@cacurapalooza/content`.
- `@cacurapalooza/web`: depends on all three packages.

Every package exposes `typecheck: tsc --noEmit`. Content/domain expose `test: vitest run`; web exposes `test: vitest run`, `build: tsc --noEmit && vite build`, and `e2e: playwright test`. TypeScript uses `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and `noImplicitOverride`. Add project references in dependency order.

Create an empty export module (`export {}`) at each library `src/index.ts`, so the initial typecheck has an input file without inventing behavior.

Each library `package.json` sets `"types": "./src/index.ts"` and `"exports": { ".": "./src/index.ts" }`; `tsconfig.base.json` uses `"moduleResolution": "Bundler"`. This makes workspace package-name imports resolve through their public indexes without private deep imports.

- [ ] **Step 3: Install dependencies into their consuming workspaces**

Run:

```bash
npm install --workspace @cacurapalooza/content zod
npm install --workspace @cacurapalooza/web react react-dom dexie zod
npm install -D typescript vite @vitejs/plugin-react vitest @vitest/coverage-v8 eslint @eslint/js typescript-eslint jsdom @testing-library/react @testing-library/user-event fake-indexeddb @playwright/test @types/react @types/react-dom
npm install
```

Expected: `package-lock.json` is created with no install error.

- [ ] **Step 4: Run scaffold verification without pretending empty tests passed**

Run: `npm run typecheck && npm run build`

Expected: all configured workspaces exit 0. Do not run Vitest and do not add `--passWithNoTests`; the first tests arrive in Task 2.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json tsconfig.base.json eslint.config.js .editorconfig apps packages
git commit -m "chore: scaffold cacurapalooza workspaces"
```

### Task 2: Define shared contracts and validate the content package

**Files:**
- Create: `packages/contracts/src/category.ts`
- Create: `packages/contracts/src/content.ts`
- Create: `packages/contracts/src/events.ts`
- Create: `packages/contracts/src/commands.ts`
- Create: `packages/contracts/src/projections.ts`
- Modify: `packages/contracts/src/index.ts`
- Create: `packages/content/src/schema.ts`
- Create: `packages/content/src/validateContent.ts`
- Create: `packages/content/src/canonicalContent.ts`
- Create: `packages/content/src/party-content.json`
- Modify: `packages/content/src/index.ts`
- Test: `packages/content/src/validateContent.test.ts`
- Test: `packages/content/src/contentSafety.test.ts`
- Test: `packages/content/src/contentPools.test.ts`
- Test: `packages/content/src/canonicalContent.test.ts`

- [ ] **Step 1: Write failing structural schema tests**

```ts
it('reports stable paths for malformed IDs and missing required fields', () => {
  const result = validateContent(invalidFixture)
  expect(result.success).toBe(false)
  expect(result.errors).toContainEqual(
    expect.objectContaining({ code: 'INVALID_ID', path: 'missions.0.id' }),
  )
})
```

- [ ] **Step 2: Run the structural tests and verify failure**

Run: `npm test --workspace @cacurapalooza/content -- validateContent.test.ts`

Expected: FAIL because `validateContent` does not exist.

- [ ] **Step 3: Implement shared types, base Zod schemas, and stable error mapping**

Define `CATEGORY_ORDER`, event/content ID branded types, all content interfaces, structural field validation, and deterministic Zod-issue-to-domain-error mapping. Export contracts only through `packages/contracts/src/index.ts`.

- [ ] **Step 4: Run structural tests and verify pass**

Run: `npm test --workspace @cacurapalooza/content -- validateContent.test.ts`

Expected: PASS for valid shape and exact malformed-field errors.

- [ ] **Step 5: Write failing safety and cross-reference tests**

Cover alcohol alternatives, media recipient/operator validation, consent for third parties, prohibited Legacy flags, Quiz `failureMissionId`/`failureCelebrationId`, and every unresolved reference:

```ts
it('rejects cross-category dependencies omitted by an author', () => {
  const result = validateContent(modifierReferencingMissionWithoutDependency)
  expect(result.errors).toContainEqual(
    expect.objectContaining({ code: 'DERIVED_DEPENDENCY_MISMATCH' }),
  )
})
```

- [ ] **Step 6: Run safety tests and verify failure**

Run: `npm test --workspace @cacurapalooza/content -- contentSafety.test.ts`

Expected: FAIL with missing safety/cross-reference validations.

- [ ] **Step 7: Implement safety and cross-reference validation**

```ts
export const CATEGORY_ORDER = [
  'quiz',
  'mission',
  'tribunal',
  'instant_prize',
] as const

export type CategoryId = (typeof CATEGORY_ORDER)[number]

export interface ContentPackage {
  semanticVersion: string
  quizQuestions: QuizQuestion[]
  missions: Mission[]
  tribunalQuestions: TribunalQuestion[]
  instantPrizes: InstantPrize[]
  legacySuggestions: LegacyChallenge[]
  legacySeed: LegacyChallenge
  celebrationCopy: CelebrationCopy[]
  categoryWeights: Record<CategoryId, number>
  superprizeRules: SuperprizeModifier[]
  whatsAppRecipients: WhatsAppRecipient[]
}
```

Derive modifier dependencies from referenced content and compare them with authored `requiredCategoryIds`; never trust the authored list alone.

- [ ] **Step 8: Run safety tests and verify pass**

Run: `npm test --workspace @cacurapalooza/content -- contentSafety.test.ts`

Expected: PASS for every safety and cross-reference case.

- [ ] **Step 9: Write failing pool, weight, and solo-safe modifier tests**

Cover two Quiz items for Franco/Lustri/Ambos, two items for every card-offer pool, safe integer weights `1..1_000_000`, Superprize probability `0..20`, and one solo-safe modifier per category when probability is positive.

- [ ] **Step 10: Run pool tests and verify failure**

Run: `npm test --workspace @cacurapalooza/content -- contentPools.test.ts`

Expected: FAIL with missing pool/weight validation.

- [ ] **Step 11: Implement pool/weight validation and add a valid development package**

Include at least two distinct items per required pool and mark all copy as development fixtures. Do not attempt final party copy in this phase.

- [ ] **Step 12: Run pool tests and verify pass**

Run: `npm test --workspace @cacurapalooza/content -- contentPools.test.ts`

Expected: PASS; the full development package validates.

- [ ] **Step 13: Write failing canonicalization and digest tests**

Test fixed collection/key order, identical SHA-256 across repeated serialization, and a changed digest after one content-field mutation.

- [ ] **Step 14: Implement canonical serialization and digest generation**

Use UTF-8 JSON with recursively sorted object keys and content arrays in authored order. Use Web Crypto SHA-256 and return uppercase hexadecimal. Export the validated content loader, validator, and digest API through `packages/content/src/index.ts`.

- [ ] **Step 15: Run focused and workspace tests**

Run:

```bash
npm test --workspace @cacurapalooza/content -- canonicalContent.test.ts
npm test --workspace @cacurapalooza/content
npm run typecheck
```

Expected: PASS; digest determinism, schema, safety, pools, and cross-references are covered.

- [ ] **Step 16: Commit**

```bash
git add packages/contracts packages/content
git commit -m "feat: define validated party content contracts"
```

### Task 3: Implement category configuration and deterministic selection

**Files:**
- Create: `packages/domain/src/category/configuration.ts`
- Create: `packages/domain/src/category/initializeConfiguration.ts`
- Create: `packages/domain/src/category/selection.ts`
- Create: `packages/domain/src/category/modifierEligibility.ts`
- Test: `packages/domain/src/category/configuration.test.ts`
- Test: `packages/domain/src/category/configurationMatrix.test.ts`
- Test: `packages/domain/src/category/selection.test.ts`
- Test: `packages/domain/src/category/modifierEligibility.test.ts`

- [ ] **Step 1: Write failing initialization, event-payload, rejection, and boundary tests**

```ts
it.each(CATEGORY_ORDER)('supports %s as the sole category', (categoryId) => {
  const next = decideCategoryConfiguration(openSession, {
    expectedRevision: 1,
    expectedEnabledCategoryIds: CATEGORY_ORDER,
    proposedEnabledCategoryIds: [categoryId],
  })
  expect(next.events[0].payload.enabledCategoryIds).toEqual([categoryId])
  expect(next.events[0].payload.previousEnabledCategoryIds).toEqual(CATEGORY_ORDER)
  expect(next.events[0].payload.configurationRevision).toBe(2)
  expect(selectCategory(next.projection, 0)).toBe(categoryId)
})

it('uses exact cumulative boundaries', () => {
  const ranges = deriveCategoryRanges({ quiz: 2, mission: 3 }, ['quiz', 'mission'])
  expect(selectFromRanges(ranges, 0)).toBe('quiz')
  expect(selectFromRanges(ranges, 1)).toBe('quiz')
  expect(selectFromRanges(ranges, 2)).toBe('mission')
  expect(() => selectFromRanges(ranges, 5)).toThrow('DRAW_OUT_OF_RANGE')
})
```

- [ ] **Step 2: Run the tests to verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- category`

Expected: FAIL because configuration and selection deciders do not exist.

- [ ] **Step 3: Implement initialization and the pure configuration decision**

```ts
export interface SaveCategoryAvailabilityCommand {
  expectedRevision: number
  expectedEnabledCategoryIds: readonly CategoryId[]
  proposedEnabledCategoryIds: readonly CategoryId[]
}

export function initializeCategoryConfiguration(): CategoryConfiguration {
  return { configurationRevision: 1, enabledCategoryIds: [...CATEGORY_ORDER] }
}

export function canonicalizeCategories(ids: readonly CategoryId[]): CategoryId[] {
  const set = new Set(ids)
  return CATEGORY_ORDER.filter((id) => set.has(id))
}

export function decideCategoryConfiguration(
  session: WritableSessionState,
  command: SaveCategoryAvailabilityCommand,
): CategoryConfigurationDecision
```

Reject empty, unchanged, invalid-content, stale revision/previous set, non-writable, closing, and sealed states. Every rejection returns no events and the byte-identical prior projection. Emit exactly one `category_availability_changed` event for a valid change, with the three normative payload fields in canonical order.

- [ ] **Step 4: Run the focused configuration tests and verify pass**

Run: `npm test --workspace @cacurapalooza/domain -- configuration.test.ts`

Expected: PASS for revision-1 initialization, valid event payloads, and unchanged state/checksum on every rejection.

- [ ] **Step 5: Write the exhaustive selection/configuration matrix tests**

Test all 15 non-empty subsets, canonical ordering/checksum equality, each category as sole mode, disabled zero-probability, history preservation across disable/re-enable, the twice-consecutively rule with one versus multiple enabled categories, modifier dependencies, and every cumulative boundary.

- [ ] **Step 6: Run matrix tests and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- configurationMatrix.test.ts selection.test.ts modifierEligibility.test.ts`

Expected: FAIL because integer ranges, repetition handling, and dependency filtering are incomplete.

- [ ] **Step 7: Implement integer ranges, repetition, and dependency filtering**

Use safe-integer addition only. Disabled categories get no range. In sole-category mode, accept only draw `0` and bypass the consecutive-category rejection. With multiple categories, exclude the third consecutive occurrence when another enabled category has positive weight. Keep per-category recent history when a category is disabled and restore that same history when it is re-enabled. Filter any modifier whose derived or declared dependency is disabled, while preserving at least one solo-safe modifier.

- [ ] **Step 8: Run tests and typecheck**

Run: `npm test --workspace @cacurapalooza/domain && npm run typecheck`

Expected: PASS, including all 15 subsets, canonical history preservation, each internal boundary, and `sumOfEnabledWeights` rejection.

- [ ] **Step 9: Commit**

```bash
git add packages/domain/src/category
git commit -m "feat: add runtime category configuration engine"
```

### Task 4: Implement the round state machine and event replay

**Files:**
- Create: `packages/domain/src/round/state.ts`
- Create: `packages/domain/src/round/startRound.ts`
- Create: `packages/domain/src/round/spinRound.ts`
- Create: `packages/domain/src/round/presentInstantPrizeOffer.ts`
- Create: `packages/domain/src/round/selectCard.ts`
- Create: `packages/domain/src/round/resolveInstantPrize.ts`
- Create: `packages/domain/src/round/refuseOrFinishRound.ts`
- Create: `packages/domain/src/round/dispatchRoundCommand.ts`
- Create: `packages/domain/src/events/createEvent.ts`
- Create: `packages/domain/src/projections/applyConfigurationEvent.ts`
- Create: `packages/domain/src/projections/applyRoundEvent.ts`
- Create: `packages/domain/src/projections/replaySession.ts`
- Modify: `packages/domain/src/index.ts`
- Test: `packages/domain/src/round/instantPrizeRound.test.ts`
- Test: `packages/domain/src/round/configurationPinning.test.ts`
- Test: `packages/domain/src/round/replay.test.ts`

- [ ] **Step 1: Write the exact Phase 1 command/event contract**

Phase 1 implements one real, spec-compliant `instant_prize` demo path. Commands are `START_ROUND`, `COMPLETE_SPIN`, `PRESENT_INSTANT_PRIZE_OFFER`, `SELECT_CARD`, `ANNOUNCE_INSTANT_PRIZE`, `REFUSE_ACTIVITY`, `ABANDON_ROUND`, and `FINISH_ROUND`. It emits only `round_started`, the atomic `wheel_spun`/`category_revealed`/`upgrade_applied` batch, `cards_presented`, `card_selected`, `instant_prize_announced`, `activity_refused`, operator/technical `round_abandoned`, and `round_completed`, plus the category event from Task 3. Quiz subject, Mission, Tribunal ballot, Superprize resolution, all-cards refusal, and Legacy commands are intentionally deferred to Phase 2.

- [ ] **Step 2: Write failing Instant Prize transition tests**

Cover `Idle → Identification → Spin → Offer → Selection → Activity → Celebration → Idle`, two-card offer identity, one visible-card refusal followed by acceptance of the other visible card, explicit operator/technical abandonment, and immutable configuration pinning. The offer still records the active `legacyChallengeId`, but selecting/refusing Legacy is deferred to Phase 2.

```ts
it('pins the category revision when a round starts', () => {
  const decision = startRound(stateAtRevision(4, ['instant_prize']))
  expect(decision.events).toEqual([
    expect.objectContaining({
      eventType: 'round_started',
      payload: expect.objectContaining({
        configurationRevision: 4,
        enabledCategoryIds: ['instant_prize'],
      }),
    }),
  ])
})
```

- [ ] **Step 3: Run transition tests to verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- instantPrizeRound.test.ts`

Expected: FAIL because the focused round-command modules do not exist.

- [ ] **Step 4: Implement the focused command modules**

Each file decides one transition family and stays pure. `dispatchRoundCommand.ts` uses a discriminated union and `assertNever`; it does not contain category-specific rules. Decisions return event batches only and never generate visual animation state.

- [ ] **Step 5: Run transition tests and verify pass**

Run: `npm test --workspace @cacurapalooza/domain -- instantPrizeRound.test.ts`

Expected: PASS through completion, refusal, and abandonment.

- [ ] **Step 6: Write failing configuration-during-round tests**

For every Phase 1 durable state (`Identification`, `CategoryResolved`, `CardSelection`, `Activity`, `Celebration`), save a new category configuration and assert that the active round keeps its original revision/set. `Spin` before `COMPLETE_SPIN` is transient: add a separate test proving reload there returns to `Identification`. Finish or abandon each durable case, start another round, and assert the new revision/set is pinned.

- [ ] **Step 7: Implement round-pin preservation**

Configuration events update only the session-level current configuration projection. Round reducers retain the revision/set captured by `round_started` until that round ends.

- [ ] **Step 8: Run configuration-pinning tests and verify pass**

Run: `npm test --workspace @cacurapalooza/domain -- configurationPinning.test.ts`

Expected: PASS for every durable state and next-round application.

- [ ] **Step 9: Write failing replay and negative tests**

Replay each prefix of a completed round, then test unknown event versions, illegal transitions, gaps, incomplete transaction batches, stale configuration revisions, and changed pinned category sets.

- [ ] **Step 10: Implement split projection reducers and replay**

Replay validates event version, transaction ordering, category configuration revision, round configuration pin, and legal transitions. Unknown enum/event versions fail explicitly. Export only the supported command, configuration, selection, and replay APIs through `packages/domain/src/index.ts`.

- [ ] **Step 11: Run domain phase tests**

Run: `npm test --workspace @cacurapalooza/domain -- round`

Expected: PASS for the complete Instant Prize path, every durable prefix, and explicit negative cases.

- [ ] **Step 12: Commit**

```bash
git add packages/domain
git commit -m "feat: add durable round state machine"
```

### Task 5: Add the Dexie journal and transaction coordinator

**Files:**
- Create: `apps/web/src/db/CacurapaloozaDatabase.ts`
- Create: `apps/web/src/db/schema.ts`
- Create: `apps/web/src/db/sessionRepository.ts`
- Create: `apps/web/src/db/privateVoteRepository.ts`
- Create: `apps/web/src/db/writerLeaseRepository.ts`
- Create: `apps/web/src/db/validateEventRecord.ts`
- Create: `apps/web/src/domain/DomainCoordinator.ts`
- Create: `apps/web/src/domain/commitTribunalTransaction.ts`
- Test: `apps/web/src/db/sessionRepository.test.ts`
- Test: `apps/web/src/db/privateVoteRepository.test.ts`
- Test: `apps/web/src/db/writerLeaseRepository.test.ts`
- Test: `apps/web/src/domain/DomainCoordinator.test.ts`
- Create: `apps/web/src/test/setup.ts`

- [ ] **Step 1: Write failing atomicity tests with fake IndexedDB**

```ts
it('commits a complete batch with contiguous metadata and outbox rows', async () => {
  await coordinator.execute({ type: 'COMPLETE_SPIN', categoryDraw: 0, rarityDraw: 99 })
  const events = await db.events.orderBy('sessionSequence').toArray()
  expect(events.map((event) => event.eventType)).toEqual([
    'wheel_spun', 'category_revealed', 'upgrade_applied',
  ])
  expect(events.map((event) => event.sessionSequence)).toEqual([2, 3, 4])
  expect(events.map((event) => event.transactionIndex)).toEqual([0, 1, 2])
  expect(events.every((event) => event.transactionSize === 3)).toBe(true)
  expect(await db.eventOutbox.count()).toBe(3)
})

it('leaves every store unchanged when one write fails', async () => {
  db.testHooks.failProjectionWrite = true
  await expect(coordinator.execute({ type: 'START_ROUND' })).rejects.toThrow()
  expect(await db.events.count()).toBe(0)
  expect(await db.eventOutbox.count()).toBe(0)
})
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test --workspace @cacurapalooza/web -- DomainCoordinator`

Expected: FAIL because the database and coordinator do not exist.

- [ ] **Step 3: Implement the versioned Dexie schema and strict runtime record schemas**

Create stores for sessions, events, projections, event outbox, private state, private votes, private outbox, content snapshots, leases, and quarantine. Keep Tribunal-private fields out of the event-store TypeScript type.

- [ ] **Step 4: Implement one coordinator transaction boundary**

`DomainCoordinator.execute(command)` loads the projection, calls the pure decider, adds all required event metadata (`eventId`, versions, installation/session IDs, time, build/content pins, command/transaction IDs and indexes), validates each valid happy-path record, allocates contiguous sequences, and commits event/projection/outbox changes inside one Dexie transaction. At this baseline, implement the Step 1 happy path and one coarse injected rollback only; do not yet implement the exhaustive batch-completeness/corruption checks reserved for Step 7. Do not await network or animation APIs inside the transaction.

- [ ] **Step 5: Add failing batch-corruption and abort-replay tests**

Reject incomplete batches, non-contiguous sequence numbers, mismatched transaction metadata, missing required record metadata, and strict event payload violations. Inject failure at each write boundary and assert all stores and `nextSequence` remain unchanged; replay must return the exact pre-command projection.

- [ ] **Step 6: Run corruption/abort tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- DomainCoordinator`

Expected: FAIL on strict batch validation or an injected write boundary.

- [ ] **Step 7: Implement strict batch validation and rollback-safe replay**

Validate the complete batch before opening the transaction, keep every transaction-local write awaited inside Dexie, and reload the last committed projection after any abort before returning the error to UI.

- [ ] **Step 8: Run coordinator tests and verify pass**

Run: `npm test --workspace @cacurapalooza/web -- DomainCoordinator`

Expected: PASS for multi-event commit, every injected abort, and corruption rejection.

- [ ] **Step 9: Write failing Tribunal privacy-boundary tests**

Attempt to append a question ID to generic `tribunal_offer_prepared`, and attempt to persist nickname, timestamp, installation ID, sequence, round ID, or journal/event ID in a private vote. Both must fail runtime validation. Simulate a cross-store failure and assert the generic event, private revision/state, private outbox, and optional vote all roll back.

- [ ] **Step 10: Implement the private repository and cross-store transaction helper**

`privateVoteRepository.ts` exposes strict current-state and final-vote schemas. `commitTribunalTransaction.ts` is the only API allowed to touch both generic and private stores; it uses one Dexie transaction and never creates a shared correlation key.

- [ ] **Step 11: Run privacy tests and verify pass**

Run: `npm test --workspace @cacurapalooza/web -- privateVoteRepository`

Expected: PASS for forbidden-field rejection and complete rollback.

- [ ] **Step 12: Write failing writer-lease tests**

Use a fake clock to verify 5-second heartbeat, 15-second expiry, read-only secondary context, explicit takeover confirmation, and replay-before-first-write.

- [ ] **Step 13: Implement the writer lease**

Persist lease owner/heartbeat in IndexedDB, surface a read-only projection to secondary contexts, and require the coordinator to replay after takeover before accepting a command.

- [ ] **Step 14: Run focused and full tests**

Run:

```bash
npm test --workspace @cacurapalooza/web
npm run typecheck
```

Expected: PASS with multi-event atomicity, privacy separation, abort replay, and writer-lease coverage.

- [ ] **Step 15: Commit**

```bash
git add apps/web/src/db apps/web/src/domain apps/web/src/test
git commit -m "feat: persist atomic local event journal"
```

### Task 6: Build the minimal local participant shell

**Files:**
- Create: `apps/web/src/app/App.tsx`
- Create: `apps/web/src/app/App.test.tsx`
- Create: `apps/web/src/app/useSessionProjection.ts`
- Create: `apps/web/src/bootstrap/initializeLocalSession.ts`
- Create: `apps/web/src/bootstrap/runReadinessChecks.ts`
- Create: `apps/web/src/domain/DevelopmentDemoRandomSource.ts`
- Test: `apps/web/src/bootstrap/initializeLocalSession.test.ts`
- Test: `apps/web/src/bootstrap/runReadinessChecks.test.ts`
- Create: `apps/web/src/app/screens/InvitationScreen.tsx`
- Create: `apps/web/src/app/screens/IdentificationScreen.tsx`
- Create: `apps/web/src/app/screens/DemoRoundScreen.tsx`
- Create: `apps/web/src/styles/tokens.css`
- Create: `apps/web/src/styles/global.css`
- Copy: `docs/superpowers/specs/assets/cacurapalooza-logo.png` to `apps/web/public/brand/cacurapalooza-logo.png`

- [ ] **Step 1: Write a failing clean-install bootstrap test**

Assert that the first launch atomically creates a development session manifest, `configurationRevision=1` with all four categories in canonical order, validated content snapshot/digest, active `legacySeed`, writer lease, empty event/private journals, and `nextSequence=1`. A second launch must be an idempotent no-op.

- [ ] **Step 2: Run bootstrap tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- initializeLocalSession.test.ts`

Expected: FAIL because clean-install initialization does not exist.

- [ ] **Step 3: Implement normal application bootstrap**

Validate and digest bundled content before opening live UI. Create all first-run state in one Dexie transaction and acquire the writer lease. Mark this phase's session `development`; “real party” creation remains unavailable until cloud readiness exists in Phase 4.

- [ ] **Step 4: Run bootstrap tests and verify pass**

Run: `npm test --workspace @cacurapalooza/web -- initializeLocalSession.test.ts`

Expected: PASS for clean install, idempotent reopen, and rollback on an injected snapshot write failure.

- [ ] **Step 5: Write failing readiness tests**

Cover invalid content, failed IndexedDB write/reload diagnostic, active/secondary writer lease, persistent-storage granted/denied, and cloud status. Assert that development demo remains labeled and usable without cloud while real-party mode is blocked.

- [ ] **Step 6: Implement readiness checks**

Return stable codes and severity for content, storage, lease, persistence, and cloud status. Do not let components infer readiness from exception strings.

- [ ] **Step 7: Run readiness tests and verify pass**

Run: `npm test --workspace @cacurapalooza/web -- runReadinessChecks.test.ts`

Expected: PASS with stable readiness codes and participant UI blocked on fatal local failures.

- [ ] **Step 8: Write a failing participant-shell test**

```tsx
it('starts anonymously and renders the configuration-pinned demo round', async () => {
  render(<App services={await normalDevelopmentServices()} />)
  await user.click(screen.getByRole('button', { name: /começar/i }))
  await user.click(screen.getByRole('button', { name: /jogar anonimamente/i }))
  await user.click(screen.getByRole('button', { name: /girar/i }))
  expect(await screen.findByTestId('demo-round')).toHaveTextContent('Prêmio Instantâneo')
  expect(await readConfiguration()).toEqual({
    configurationRevision: 1,
    enabledCategoryIds: CATEGORY_ORDER,
  })
})
```

- [ ] **Step 9: Run the participant test to verify failure**

Run: `npm test --workspace @cacurapalooza/web -- App.test.tsx`

Expected: FAIL because the app shell is not implemented.

- [ ] **Step 10: Implement projection-driven screens**

Render from the durable projection, not a parallel UI state machine. For this labeled development-session increment, `DevelopmentDemoRandomSource` returns the exact integer draw inside the enabled Instant Prize range and a non-Super rarity draw; it does not alter the revision-1 all-enabled configuration. Phase 2 replaces it with the production random source when every category flow exists. Use the approved logo, black text on light paper, minimum 48×48 targets, 20px participant copy, and visible focus.

- [ ] **Step 11: Add failing readiness-screen component tests**

Assert fatal local failures block Start, a secondary writer shows read-only state, and development mode shows cloud “not configured” without claiming party readiness.

- [ ] **Step 12: Run readiness-screen tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- App.test.tsx -t "readiness"`

Expected: FAIL because readiness codes are not rendered.

- [ ] **Step 13: Implement setup/readiness screens**

Show content validation, IndexedDB write/reload diagnostic, writer lease, persistent-storage status, and the development-session label. Cloud readiness remains “not configured”; it blocks real-party mode but not this development demo.

- [ ] **Step 14: Run component tests and build**

Run: `npm test --workspace @cacurapalooza/web && npm run build`

Expected: PASS and a production bundle under `apps/web/dist`.

- [ ] **Step 15: Commit**

```bash
git add apps/web
git commit -m "feat: add durable local participant shell"
```

### Task 7: Add the first iPad browser acceptance gate

**Files:**
- Modify: `apps/web/package.json`
- Modify: `apps/web/playwright.config.ts`
- Create: `apps/web/e2e/local-demo.spec.ts`
- Create: `apps/web/e2e/accessibility-smoke.spec.ts`
- Create: `apps/web/src/test/testHarness.ts`
- Create: `apps/web/scripts/assert-production-bundle.mjs`
- Test: `apps/web/scripts/assert-production-bundle.test.mjs`

- [ ] **Step 1: Install the WebKit browser binary**

Run: `npm exec playwright install webkit`

Expected: Playwright reports WebKit installed or already present.

- [ ] **Step 2: Configure exact Playwright servers and projects**

Set `webServer.command` to `npm run dev --workspace @cacurapalooza/web -- --mode test --host 127.0.0.1`, URL `http://127.0.0.1:4173`, and `reuseExistingServer: false`. Configure `ipad-webkit` from Playwright's iPad device descriptor and `chromium-diagnostic` with the same viewport. Set the web app's `dev` script to `vite --port 4173 --strictPort`.

- [ ] **Step 3: Write failing Playwright scenarios**

The main scenario must reset a normal all-enabled development session, then perform: start, anonymous identification, spin, deterministic Instant Prize category reveal, Premium upgrade, two-card offer, select a prize card, announce the prize, finish celebration, and return to invitation. Assert the exact durable event types and revision-1/all-enabled pin through the test harness. Reload once after every durable state in a table-driven test and assert the same semantic screen returns; reload during transient pre-commit Spin must return to Identification. Also test target sizes and computed foreground/background contrast.

- [ ] **Step 4: Run to verify the scenarios fail before fixtures are wired**

Run: `npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit`

Expected: FAIL on the missing deterministic test-session bootstrap.

- [ ] **Step 5: Write and run a failing production-bundle guard test**

The Node test imports `assertProductionBundleClean(directory)`, creates a temporary bundle containing `__CACURA_TEST__`, and expects a failure naming that file; a clean fixture must pass.

Run: `npm test --workspace @cacurapalooza/web -- scripts/assert-production-bundle.test.mjs`

Expected: FAIL because the guard module does not exist.

- [ ] **Step 6: Implement the bundle guard and test-mode deterministic harness**

Implement `assert-production-bundle.mjs`, add `verify:bundle: node scripts/assert-production-bundle.mjs dist`, and make its unit test pass. Expose overrideable category/rarity draws, a resettable test database, durable event-type inspection, and projection inspection only when `import.meta.env.MODE === 'test'`. Normal development mode continues to use `DevelopmentDemoRandomSource`.

- [ ] **Step 7: Build and prove the test harness is absent**

Run: `npm run build --workspace @cacurapalooza/web && npm run verify:bundle --workspace @cacurapalooza/web`

Expected: PASS; the scanner checks every generated JS/HTML file and reports zero occurrences of `__CACURA_TEST__`.

- [ ] **Step 8: Run focused browser tests**

Run:

```bash
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit --grep "complete durable demo"
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit --grep "reload durable states"
```

Expected: PASS; the completed flow records `round_started`, the three-event spin batch, `cards_presented`, `card_selected`, `instant_prize_announced`, and `round_completed`.

- [ ] **Step 9: Run the phase gate**

Run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run verify:bundle --workspace @cacurapalooza/web
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit
```

Expected: every command exits 0; the iPad project completes the durable demo round and reload test.

- [ ] **Step 10: Commit**

```bash
git add apps/web
git commit -m "test: add ipad foundation acceptance gate"
```

### Phase 1 completion checkpoint

- [ ] Run `npm test --workspace @cacurapalooza/content -- canonicalContent.test.ts`; expect deterministic digest and mutation-sensitivity assertions to pass.
- [ ] Run `npm test --workspace @cacurapalooza/domain -- configurationMatrix.test.ts configurationPinning.test.ts`; expect all 15 subsets and every Phase 1 durable state to pass.
- [ ] Run `npm test --workspace @cacurapalooza/web -- DomainCoordinator privateVoteRepository writerLeaseRepository initializeLocalSession`; expect atomicity, privacy, lease, and clean-install suites to pass.
- [ ] Run `npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit`; expect the full durable demo and reload matrix to pass.
- [ ] Run `git status --short`; expect no output after the final task commit.
- [ ] Proceed to `2026-07-30-cacurapalooza-02-participant-experience.md`.
