# Cacurapalooza Participant Experience Implementation Plan

> **Superseded:** Do not execute this plan. It was replaced by `docs/superpowers/plans/2026-07-31-cacurapalooza-v2-roadmap.md` and its four v2 phase plans.

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the complete local participant experience for all categories, Superprize, Desafio Legado, the approved visual identity, and offline iPad operation.

**Architecture:** Extend the pure domain with one focused module per activity family, then render only durable projections in React. The wheel and celebration layers are transient, skippable presentations over committed results. Tribunal continues through the separate private ledger, while Legacy is a transversal card with its own invariant.

**Tech Stack:** React, TypeScript, Vite, Dexie, Zod, CSS/SVG/Web Animations, vite-plugin-pwa, Vitest, Testing Library, Playwright WebKit.

---

## Chunk 1: Complete local participant game

**Depends on:** `docs/superpowers/plans/2026-07-30-cacurapalooza-01-foundation-domain.md`

**Specification:** `docs/superpowers/specs/2026-07-30-cacurapalooza-webapp-design.md`

### Planned file structure

- `packages/domain/src/quiz/`: subject selection, answer, and failure conversion.
- `packages/domain/src/mission/`: consent-safe mission resolution and operator confirmation.
- `packages/domain/src/tribunal/`: generic events and private-state decisions without join keys.
- `packages/domain/src/legacy/`: reveal, refusal, completion, successor, and invariant enforcement.
- `packages/domain/src/superprize/`: eligible modifier selection and resolution.
- `apps/web/src/app/screens/`: one route-level screen per durable participant state.
- `apps/web/src/app/components/cascade/`: wheel, upgrade, and card presentations.
- `apps/web/src/app/components/activities/`: focused category/Legacy UI components.
- `apps/web/src/styles/`: tokens, collage primitives, motion, and screen styles.
- `apps/web/e2e/`: full-flow, privacy, accessibility, PWA, and performance tests.

### Task 1: Extend contracts and content for every local flow

**Files:**
- Modify: `packages/contracts/src/content.ts`
- Modify: `packages/contracts/src/events.ts`
- Modify: `packages/contracts/src/commands.ts`
- Modify: `packages/contracts/src/projections.ts`
- Modify: `packages/contracts/src/index.ts`
- Modify: `packages/content/src/schema.ts`
- Modify: `packages/content/src/validateContent.ts`
- Modify: `packages/content/src/party-content.json`
- Create: `packages/content/src/eventContentReadiness.ts`
- Test: `packages/content/src/eventContentReadiness.test.ts`
- Test: `packages/content/src/fullContentContract.test.ts`

- [ ] **Step 1: Write failing complete-contract tests**

Require every normative event/command payload in Sections 6–9 and 12.3, including conditional Quiz failure fields, Tribunal generic payload exclusions, media/recipient validation, Legacy proposal snapshots, and Superprize dependencies.

- [ ] **Step 2: Run contract tests and verify failure**

Run: `npm test --workspace @cacurapalooza/content -- fullContentContract.test.ts`

Expected: FAIL on missing activity contracts and validators.

- [ ] **Step 3: Implement the complete contracts and validation**

Keep commands/events as discriminated unions and all schemas strict. Export public types only from package indexes. Expand development content to satisfy every pool, including safe alcohol-free alternatives and one solo-safe modifier per category.

- [ ] **Step 4: Write failing event-content readiness tests**

Development fixtures may run with `contentStatus: "development"`. Real-party session creation requires `contentStatus: "event"`, non-development copy, a confirmed WhatsApp recipient mapping, and user-supplied Franco/Lustri/Ambos Quiz facts. The readiness validator must return stable blocking codes instead of accepting placeholder-like text.

- [ ] **Step 5: Run readiness tests and verify failure**

Run: `npm test --workspace @cacurapalooza/content -- eventContentReadiness.test.ts`

Expected: FAIL because development/event readiness separation does not exist.

- [ ] **Step 6: Implement readiness separation**

Do not hard-code unknown birthday facts. Keep a fully executable development package and a deterministic validator that blocks only real-party creation until event content is supplied and approved.

- [ ] **Step 7: Run and commit**

Run: `npm test --workspace @cacurapalooza/content && npm run typecheck`

Expected: PASS; development mode is executable and event mode rejects unapproved content.

```bash
git add packages/contracts packages/content
git commit -m "feat: complete participant content contracts"
```

### Task 2: Implement the shared offer and repetition engine

**Files:**
- Create: `packages/domain/src/offer/selectVisibleOffer.ts`
- Create: `packages/domain/src/offer/recentContentHistory.ts`
- Create: `packages/domain/src/offer/eligiblePoolDigest.ts`
- Create: `packages/domain/src/offer/commitOffer.ts`
- Test: `packages/domain/src/offer/selectVisibleOffer.test.ts`
- Test: `packages/domain/src/offer/recentContentHistory.test.ts`
- Test: `packages/domain/src/offer/offerReplay.test.ts`
- Modify: `packages/domain/src/projections/applyRoundEvent.ts`
- Modify: `packages/domain/src/projections/replaySession.ts`
- Modify: `packages/domain/src/index.ts`

- [ ] **Step 1: Write failing pool/repetition tests**

For Quiz by subject and every other category, test the last-five shown-ID window, distinct two-card offers, oldest-first relaxation, disabled-category exclusion, content-pool exhaustion, and per-category history preservation after disable/re-enable. Tribunal returns private question IDs only to the private decision path.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- selectVisibleOffer recentContentHistory`

Expected: FAIL because the shared offer engine does not exist.

- [ ] **Step 3: Implement deterministic offer selection**

Accept explicit integer draws, validated content, category/subject, recent history, and round-pinned enabled categories. Return two distinct IDs and an eligibility-input digest. Never read time, UI state, or randomness internally.

- [ ] **Step 4: Write failing commit/replay tests**

For non-Tribunal, assert `cards_presented` commits both IDs and `eligiblePoolDigest`, and reload reproduces the offer without invoking selection again. For Tribunal, test only that the selector returns IDs through its explicitly private result type and that the generic commit helper rejects them; private pending-state commit/replay is deferred explicitly to Task 5, after those files exist.

- [ ] **Step 5: Run commit/replay tests and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- offerReplay.test.ts`

Expected: FAIL because committed-offer replay is not wired.

- [ ] **Step 6: Implement offer commits and replay**

Update the existing non-Tribunal round projection/replay reducers. Keep Tribunal persistence out of this task.

- [ ] **Step 7: Run the complete offer suite**

Run: `npm test --workspace @cacurapalooza/domain -- offer`

Expected: PASS for every category, subject, relaxation boundary, and no-redraw replay.

- [ ] **Step 8: Commit**

```bash
git add packages/domain/src/offer packages/domain/src/projections packages/domain/src/index.ts
git commit -m "feat: add shared content offer engine"
```

### Task 3: Implement Quiz Cacura

**Files:**
- Create: `packages/domain/src/quiz/selectSubject.ts`
- Create: `packages/domain/src/quiz/presentQuizOffer.ts`
- Create: `packages/domain/src/quiz/answerQuiz.ts`
- Test: `packages/domain/src/quiz/quizFlow.test.ts`
- Create: `apps/web/src/app/screens/QuizSubjectScreen.tsx`
- Create: `apps/web/src/app/components/activities/QuizActivity.tsx`
- Test: `apps/web/src/app/components/activities/QuizActivity.test.tsx`
- Modify: `packages/domain/src/round/dispatchRoundCommand.ts`
- Modify: `packages/domain/src/projections/applyRoundEvent.ts`
- Modify: `packages/domain/src/projections/replaySession.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `apps/web/src/db/validateEventRecord.ts`

- [ ] **Step 1: Write failing domain tests**

Test card binding only after Franco/Lustri/Ambos, two distinct eligible questions, correct-answer celebration, wrong-answer Mission when Mission is enabled, and `failureCelebrationId` with no activity when Mission is disabled.

```ts
it('does not launch a disabled Mission after a wrong Quiz answer', () => {
  const result = answerQuiz(soleQuizRound, wrongAnswer)
  expect(result.events[0].payload).toMatchObject({
    failureOutcomeKind: 'celebration',
    failureCelebrationId: 'quiz-nearly-there',
  })
  expect(result.events.some((event) => event.eventType === 'mission_resolved')).toBe(false)
})
```

- [ ] **Step 2: Run domain tests and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- quizFlow.test.ts`

Expected: FAIL because Quiz deciders do not exist.

- [ ] **Step 3: Implement Quiz decisions and replay**

Commit `quiz_subject_selected` and `cards_presented` atomically, preserve the round modifier, attach nickname only to allowed non-Tribunal events, and never redraw on reload. Extend strict runtime event validation, command dispatch, round reducers, replay, and public domain exports in the same change.

- [ ] **Step 4: Run domain tests and verify pass**

Run: `npm test --workspace @cacurapalooza/domain -- quizFlow.test.ts`

Expected: PASS for all subjects and both failure branches.

- [ ] **Step 5: Write failing component tests**

Test large answer targets, explanation reveal, no defeat/zero-score copy, mission handoff, celebration handoff, and refusal back to remaining cards.

- [ ] **Step 6: Run component tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- QuizActivity.test.tsx`

Expected: FAIL because Quiz screens do not exist.

- [ ] **Step 7: Implement Quiz screens**

Use the shared offer engine and durable projection; keep explanation and failure handoff in focused components.

- [ ] **Step 8: Run component tests**

Run: `npm test --workspace @cacurapalooza/web -- QuizActivity.test.tsx`

Expected: PASS with projection-driven subject/question/answer states.

- [ ] **Step 9: Commit**

```bash
git add packages/domain apps/web/src/app apps/web/src/db/validateEventRecord.ts
git commit -m "feat: add quiz cacura flow"
```

### Task 4: Implement Missão and Prêmio Instantâneo

**Files:**
- Create: `packages/domain/src/mission/resolveMission.ts`
- Create: `packages/domain/src/mission/missionAlternatives.ts`
- Test: `packages/domain/src/mission/missionFlow.test.ts`
- Create: `packages/domain/src/prize/announcePrize.ts`
- Test: `packages/domain/src/prize/prizeFlow.test.ts`
- Create: `apps/web/src/app/components/activities/MissionActivity.tsx`
- Create: `apps/web/src/app/components/activities/PrizeActivity.tsx`
- Create: `apps/web/src/app/components/operator/InlineOperatorConfirmation.tsx`
- Create: `apps/web/src/operator/OperatorPinService.ts`
- Create: `apps/web/src/operator/OperatorPinSetup.tsx`
- Test: `apps/web/src/app/components/activities/MissionActivity.test.tsx`
- Test: `apps/web/src/app/components/activities/PrizeActivity.test.tsx`
- Test: `apps/web/src/app/components/operator/InlineOperatorConfirmation.test.tsx`
- Test: `apps/web/src/operator/OperatorPinService.test.ts`
- Test: `apps/web/src/operator/OperatorPinSetup.test.tsx`
- Modify: `packages/domain/src/round/dispatchRoundCommand.ts`
- Modify: `packages/domain/src/projections/applyRoundEvent.ts`
- Modify: `packages/domain/src/projections/replaySession.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `apps/web/src/db/validateEventRecord.ts`
- Modify: `apps/web/src/bootstrap/initializeLocalSession.ts`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing Mission/Prize domain tests**

Cover self-contained versus operator-confirmed missions, media recipient and consent, WhatsApp confirmed/unconfirmed, equal alcohol-free substitution, refusal, unavailable-prize substitution, and the distinction between generic reward metadata and disabled `instantPrizes` content.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- missionFlow.test.ts prizeFlow.test.ts`

Expected: FAIL because Mission/Prize decisions are incomplete.

- [ ] **Step 3: Implement Mission/Prize decisions**

Use the shared offer engine for both categories. The app records no media and no inventory. Operator confirmation emits the normative resolved event; rejection returns to remaining cards unless every available card is later refused after Legacy exists. Extend strict event validation, dispatch, reducers, replay, and public exports for both activity families.

- [ ] **Step 4: Run domain tests and verify pass**

Run: `npm test --workspace @cacurapalooza/domain -- missionFlow.test.ts prizeFlow.test.ts`

Expected: PASS for consent, alternatives, confirmation, and substitution.

- [ ] **Step 5: Write failing minimal PIN-service tests**

Test first-run PIN creation, PBKDF2 salt/hash persistence without plaintext, correct/incorrect verification, session-local unlock expiry, and bootstrap blocking of operator-confirmed activities until a PIN exists. Setup UI tests require matching 4–8 digit entries, reject mismatch/invalid length, and verify the stored PIN unlocks a real confirmation sheet.

- [ ] **Step 6: Run PIN tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- OperatorPinService.test.ts OperatorPinSetup.test.tsx`

Expected: FAIL because the PIN service is not implemented.

- [ ] **Step 7: Implement and wire the Phase 2 PIN service**

During development-session setup, require the facilitator to choose and confirm a 4–8 digit event PIN before any operator-confirmed activity can run. Store only random salt, PBKDF2 parameters, and hash in the session. Provide `verifyPin` and short-lived in-memory unlock APIs. The full settings/results console remains Phase 3.

- [ ] **Step 8: Run PIN service/setup tests and verify pass**

Run: `npm test --workspace @cacurapalooza/web -- OperatorPinService.test.ts OperatorPinSetup.test.tsx`

Expected: PASS for hashed persistence, setup validation, gating, and real verification.

- [ ] **Step 9: Write failing activity UI tests**

Test recipient instructions, “use your own phone” copy, equal-status alcohol-free button, third-party consent reminder, operator-confirmation boundary, and prize announcement without inventory controls.

- [ ] **Step 10: Run activity UI tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- MissionActivity PrizeActivity InlineOperatorConfirmation`

Expected: FAIL because the activity/confirmation components do not exist.

- [ ] **Step 11: Implement activity components**

The operator confirmation sheet uses the real `OperatorPinService`. It may confirm/reject only the active validation command and cannot navigate results/settings.

- [ ] **Step 12: Run and commit**

Run: `npm test --workspace @cacurapalooza/web -- MissionActivity PrizeActivity InlineOperatorConfirmation`

Expected: PASS.

```bash
git add packages/domain apps/web/src/app apps/web/src/operator apps/web/src/db/validateEventRecord.ts apps/web/src/bootstrap
git commit -m "feat: add mission and instant prize flows"
```

### Task 5: Implement private Tribunal voting

**Files:**
- Create: `packages/domain/src/tribunal/preparePrivateOffer.ts`
- Create: `packages/domain/src/tribunal/selectPrivateSlot.ts`
- Create: `packages/domain/src/tribunal/castPrivateVote.ts`
- Create: `packages/domain/src/tribunal/clearPrivateOffer.ts`
- Test: `packages/domain/src/tribunal/tribunalFlow.test.ts`
- Modify: `apps/web/src/domain/commitTribunalTransaction.ts`
- Modify: `apps/web/src/db/privateVoteRepository.ts`
- Create: `apps/web/src/app/components/activities/TribunalActivity.tsx`
- Test: `apps/web/src/app/components/activities/TribunalActivity.test.tsx`
- Test: `apps/web/src/domain/tribunalPrivacyIntegration.test.ts`
- Modify: `packages/domain/src/round/dispatchRoundCommand.ts`
- Modify: `packages/domain/src/projections/applyRoundEvent.ts`
- Modify: `packages/domain/src/projections/replaySession.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `apps/web/src/db/validateEventRecord.ts`

- [ ] **Step 1: Write failing private-state domain tests**

Test offer/reveal/refusal/vote counters, recent-question window, pending-offer survival through a temporary Legacy detour, and clearing on completion/abandonment. Generic decisions may contain slot/count only; private decisions contain no round, time, nickname, installation, sequence, or journal IDs.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- tribunalFlow.test.ts`

Expected: FAIL on missing private Tribunal decisions.

- [ ] **Step 3: Implement private decisions and strict schemas**

Use the shared offer engine with the private recent-question history, monotonic private revision, and one pending offer with A/B slots. The final vote contains only random `voteId`, `questionId`, `selectedOptionId`, content version, and digest. Wire the generic Tribunal commands/events through strict validation, dispatch, round projection, replay, and the public domain index.

- [ ] **Step 4: Write failing cross-store integration tests**

At every command, inject a failure before/after generic event, private state, optional vote, and both outboxes. Assert complete previous or next state only. Attempt a join using every exported field and assert no direct shared key.

- [ ] **Step 5: Run cross-store tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- tribunalPrivacyIntegration.test.ts`

Expected: FAIL because Tribunal lifecycle commits/replay are incomplete.

- [ ] **Step 6: Implement cross-store commits and replay**

Dispose transient nickname before preparing Tribunal. The coordinator commits generic/private halves in one Dexie transaction and restores an exact pending offer after reload.

- [ ] **Step 7: Write failing Tribunal UI tests**

Test secret copy, two non-spoiling cards, question reveal only after selection, vote confirmation without partial totals, and anonymous behavior even when a nickname was typed.

- [ ] **Step 8: Run UI tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- TribunalActivity.test.tsx`

Expected: FAIL because the activity UI is not implemented.

- [ ] **Step 9: Implement Tribunal UI**

Render only generic slot information until selection, use the private repository to resolve the selected question, and clear participant-facing state after vote confirmation.

- [ ] **Step 10: Run and commit**

Run:

```bash
npm test --workspace @cacurapalooza/domain -- tribunalFlow.test.ts
npm test --workspace @cacurapalooza/web -- TribunalActivity tribunalPrivacyIntegration
```

Expected: PASS with no direct linkage field.

```bash
git add packages/domain apps/web/src/domain apps/web/src/db apps/web/src/app/components/activities
git commit -m "feat: add private tribunal voting"
```

### Task 6: Implement Desafio Legado

**Files:**
- Create: `packages/domain/src/legacy/revealLegacy.ts`
- Create: `packages/domain/src/legacy/refuseLegacy.ts`
- Create: `packages/domain/src/legacy/completeLegacy.ts`
- Create: `packages/domain/src/legacy/proposeSuccessor.ts`
- Create: `packages/domain/src/legacy/approveSuccessor.ts`
- Create: `packages/domain/src/legacy/replaceActiveLegacy.ts`
- Test: `packages/domain/src/legacy/legacyFlow.test.ts`
- Create: `apps/web/src/app/components/activities/LegacyActivity.tsx`
- Create: `apps/web/src/app/screens/LegacySuccessorScreen.tsx`
- Test: `apps/web/src/app/components/activities/LegacyActivity.test.tsx`
- Test: `apps/web/src/app/screens/LegacySuccessorScreen.test.tsx`
- Test: `apps/web/src/domain/legacyTribunalIntegration.test.ts`
- Modify: `apps/web/src/domain/commitTribunalTransaction.ts`
- Modify: `apps/web/src/db/privateVoteRepository.ts`
- Modify: `packages/domain/src/round/dispatchRoundCommand.ts`
- Modify: `packages/domain/src/projections/applyRoundEvent.ts`
- Modify: `packages/domain/src/projections/replaySession.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `apps/web/src/db/validateEventRecord.ts`

- [ ] **Step 1: Write failing invariant/state tests**

Cover system seed, always-present third card, hidden text, reveal/refusal, all-three-card refusal, completion sentinel, blocked new rounds, system/custom successor, rejection, approval, participant departure, reload, and replacement only from Idle with no referencing offer.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- legacyFlow.test.ts`

Expected: FAIL because Legacy decisions do not exist.

- [ ] **Step 3: Implement focused Legacy decisions**

Every successful succession is one atomic archive-old/activate-new batch. `LEGACY_SUCCESSOR_PENDING` is never selectable. Refusal leaves the active challenge unchanged and returns to available category cards. Extend strict validation, dispatch, reducers, replay, and public exports for every Legacy event.

- [ ] **Step 4: Run domain tests and verify pass**

Run: `npm test --workspace @cacurapalooza/domain -- legacyFlow.test.ts`

Expected: PASS for the invariant and every recovery path.

- [ ] **Step 5: Write failing Legacy + pending-Tribunal integration tests**

From a Tribunal offer with private pending slots, test three generic outcomes: `legacy_completed`, explicit round abandonment, and true all-card refusal after both visible slots and Legacy are refused. Each must atomically clear only the pending private offer while retaining counters and recent-question history; injected failures must roll back generic and private halves.

- [ ] **Step 6: Run integration tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- legacyTribunalIntegration.test.ts`

Expected: FAIL because Legacy outcomes do not yet clear private pending state.

- [ ] **Step 7: Extend cross-store commits**

Route these three outcomes through `commitTribunalTransaction.ts`, update the private repository without a shared key, and replay the exact prior/next state.

- [ ] **Step 8: Write failing Legacy UI tests**

Test safety metadata before reveal, full text only after selection, refusal, operator completion confirmation, three suggestions/regeneration, custom text, PIN approval/rejection, and forced safe successor after participant departure.

- [ ] **Step 9: Run Legacy UI tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- LegacyActivity LegacySuccessorScreen`

Expected: FAIL because Legacy UI is not implemented.

- [ ] **Step 10: Implement Legacy UI**

Use the real PIN service for completion/custom approval and the durable successor-pending projection for reload/recovery.

- [ ] **Step 11: Run Legacy UI and integration tests**

Run: `npm test --workspace @cacurapalooza/web -- LegacyActivity LegacySuccessorScreen legacyTribunalIntegration`

Expected: PASS and no new round while successor is pending.

- [ ] **Step 12: Commit**

```bash
git add packages/domain apps/web/src/app apps/web/src/domain apps/web/src/db
git commit -m "feat: add desafio legado chain"
```

### Task 7: Implement Superprize composition and production random draws

**Files:**
- Create: `packages/domain/src/superprize/drawTier.ts`
- Create: `packages/domain/src/superprize/selectModifier.ts`
- Create: `packages/domain/src/superprize/resolveModifier.ts`
- Test: `packages/domain/src/superprize/superprizeFlow.test.ts`
- Create: `apps/web/src/domain/CryptoRandomSource.ts`
- Test: `apps/web/src/domain/CryptoRandomSource.test.ts`
- Create: `apps/web/src/app/components/activities/SuperprizeInstructions.tsx`
- Test: `apps/web/src/app/components/activities/SuperprizeInstructions.test.tsx`
- Test: `apps/web/src/domain/tribunalSuperprizeIntegration.test.ts`
- Modify: `apps/web/src/domain/commitTribunalTransaction.ts`
- Modify: `packages/domain/src/round/dispatchRoundCommand.ts`
- Modify: `packages/domain/src/projections/applyRoundEvent.ts`
- Modify: `packages/domain/src/projections/replaySession.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `apps/web/src/db/validateEventRecord.ts`
- Modify: `apps/web/src/bootstrap/initializeLocalSession.ts`

- [ ] **Step 1: Write failing draw/composition tests**

Cover inclusive 0–20% probability validation; at the default 8%, assert integer draws immediately below and exactly at the Premium/Super boundary; also cover committed rarity/modifier without reload redraw, one modifier only, dependency filtering, sole-category solo-safe modifier, refusal carryover, Legacy non-mutation, Júri Popular requiring Mission, generic reward metadata, and resolution in the underlying activity batch.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- superprizeFlow.test.ts`

Expected: FAIL because tier/modifier decisions do not exist.

- [ ] **Step 3: Implement Superprize decisions**

Select category first, then tier/modifier from eligible content using explicit integer draws supplied by the caller. Never call randomness during replay. Extend strict validation, dispatch, reducers, replay, and public exports for Superprize resolution.

- [ ] **Step 4: Write failing Web Crypto and instruction-component tests**

Stub `crypto.getRandomValues` to test unbiased integer rejection sampling at range boundaries. Ensure no `Math.random` exists in production source. UI tests cover 3–5 minute duration, extra-guest consent, refusal-safe fallback, generic reward, and underlying-activity instructions.

- [ ] **Step 5: Run random/UI tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- CryptoRandomSource SuperprizeInstructions`

Expected: FAIL because the random source and instructions do not exist.

- [ ] **Step 6: Implement the random source and modifier instructions**

Replace `DevelopmentDemoRandomSource` for every complete participant flow. Keep the development source available only to the Phase 1 historical test fixture, not normal runtime.

- [ ] **Step 7: Write the failing Tribunal + Superprize atomic integration test**

With an active modifier, cast a Tribunal vote and assert one local transaction writes the final private vote/private outbox, updated private state, generic `tribunal_resolved`, generic `superprize_resolved`, event outbox records, and both projections. Inject failure at every write boundary and assert complete rollback.

- [ ] **Step 8: Run the integration test and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- tribunalSuperprizeIntegration.test.ts`

Expected: FAIL because `commitTribunalTransaction` does not yet include Superprize resolution.

- [ ] **Step 9: Extend the cross-ledger coordinator**

Accept the committed modifier resolution in the same Dexie transaction and preserve the no-shared-correlation-key privacy constraint.

- [ ] **Step 10: Run all Superprize tests**

Run:

```bash
npm test --workspace @cacurapalooza/domain -- superprizeFlow.test.ts
npm test --workspace @cacurapalooza/web -- CryptoRandomSource SuperprizeInstructions
npm test --workspace @cacurapalooza/web -- tribunalSuperprizeIntegration.test.ts
```

Expected: PASS for deterministic draws, no production `Math.random`, and complete cross-ledger atomicity.

- [ ] **Step 11: Commit**

```bash
git add packages/domain apps/web/src/domain apps/web/src/db/validateEventRecord.ts apps/web/src/app/components/activities apps/web/src/bootstrap
git commit -m "feat: add superprize composition"
```

### Task 8: Build the Temu × Cacurapalooza cascade and responsive screens

**Files:**
- Create: `apps/web/src/app/components/cascade/Wheel.tsx`
- Create: `apps/web/src/app/components/cascade/CategoryReveal.tsx`
- Create: `apps/web/src/app/components/cascade/UpgradeReveal.tsx`
- Create: `apps/web/src/app/components/cascade/CardOffer.tsx`
- Create: `apps/web/src/app/components/cascade/Celebration.tsx`
- Create: `apps/web/src/app/components/cascade/useSkippablePresentation.ts`
- Test: `apps/web/src/app/components/cascade/Cascade.test.tsx`
- Create: `apps/web/src/styles/collage.css`
- Create: `apps/web/src/styles/cascade.css`
- Create: `apps/web/src/styles/motion.css`
- Create: `apps/web/src/app/ParticipantStateRouter.tsx`
- Modify: `apps/web/src/styles/tokens.css`
- Modify: `apps/web/src/styles/global.css`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing cascade behavior tests**

Test enabled-category-only segments, repeated single-category segments, committed result under the pointer, two visible category cards plus hidden Legacy, skip after one second, maximum reveal duration, reduced motion, and no semantic state change before durable commit.

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- Cascade.test.tsx`

Expected: FAIL because the cascade components do not exist.

- [ ] **Step 3: Add failing contrast, target, input, and reduced-motion tests**

Use computed styles at portrait/landscape iPad viewports. Assert participant text ≥20px, targets ≥48×48 with at least 8px between adjacent targets, visible focus, AA contrast for normal/disabled/loading/error states, touch-only operation without hover, keyboard entry for nickname/custom Legacy, and reduced-motion equivalence.

- [ ] **Step 4: Run visual-accessibility tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- Cascade.test.tsx -t "accessibility"`

Expected: FAIL because the cascade styles and controls do not exist.

- [ ] **Step 5: Implement accessible SVG wheel and presentation controller**

The SVG is decorative beside an ARIA live result. Rotation is computed from the committed category, never the inverse. Single-category mode repeats only that label. Animations use transform/opacity and cancel cleanly.

- [ ] **Step 6: Implement the approved visual system and participant router**

Use `ParticipantStateRouter.tsx` to map durable states to focused screen/activity components so `App.tsx` remains orchestration-only. Use the supplied logo, hot pink/lilac/acid lime/cyan collage surfaces, black ink, torn-paper masks, waves, stars, lightning, dots, Temu orange calls to action, and print texture only behind large/decorative areas. Never use “Tudo que o Sol Toca.” Never place white text on white/near-white.

- [ ] **Step 7: Run and commit**

Run: `npm test --workspace @cacurapalooza/web -- Cascade`

Expected: PASS for behavior, accessibility, and single-category presentation.

```bash
git add apps/web/src/app apps/web/src/styles
git commit -m "feat: build cacurapalooza reward cascade"
```

### Task 9: Make the complete participant flow an offline PWA

**Files:**
- Modify: `apps/web/package.json`
- Modify: `apps/web/vite.config.ts`
- Modify: `apps/web/src/main.tsx`
- Create: `apps/web/public/manifest.webmanifest`
- Create: `apps/web/public/brand/pwa-source.svg`
- Create: `apps/web/public/brand/pwa-192.png`
- Create: `apps/web/public/brand/pwa-512.png`
- Create: `apps/web/public/brand/maskable-512.png`
- Create: `apps/web/public/brand/apple-touch-icon-180.png`
- Create: `apps/web/src/pwa/registerServiceWorker.ts`
- Create: `apps/web/src/pwa/updatePolicy.ts`
- Test: `apps/web/src/pwa/updatePolicy.test.ts`
- Create: `apps/web/src/diagnostics/PerformanceProbe.ts`
- Create: `apps/web/src/diagnostics/PerformanceRehearsalScreen.tsx`
- Test: `apps/web/src/diagnostics/PerformanceProbe.test.ts`
- Create: `apps/web/e2e/all-categories.spec.ts`
- Create: `apps/web/e2e/offline-participant.spec.ts`
- Create: `apps/web/e2e/participant-accessibility.spec.ts`
- Create: `apps/web/e2e/participant-performance.spec.ts`

- [ ] **Step 1: Install and configure PWA tooling**

Run: `npm install -D --workspace @cacurapalooza/web vite-plugin-pwa @vite-pwa/assets-generator`

Expected: lockfile updates without install errors. While modifying `apps/web/package.json`, also add `"preview": "vite preview"`.

- [ ] **Step 2: Write failing update-policy and browser matrices**

An open party session may download but not activate a new shell/content package. A closed development session may activate after explicit reload.

- [ ] **Step 3: Run focused tests and verify failure**

Run:

```bash
npm test --workspace @cacurapalooza/web -- updatePolicy.test.ts
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit --grep "service worker controls offline reload"
```

Expected: unit test FAIL because update policy is absent; browser test FAIL because no service worker controls the reload.

- [ ] **Step 4: Implement manifest, exact icons, registration, caching, and update policy**

Add `pwa:assets: pwa-assets-generator --preset minimal-2023 public/brand/pwa-source.svg` and run `npm run pwa:assets --workspace @cacurapalooza/web`; commit/rename outputs to the four exact paths in the file list and reference each size/purpose in the manifest. Import and invoke `registerServiceWorker.ts` from `main.tsx`. Cache the immutable app shell, approved brand assets, and pinned content snapshot; do not cache API mutation responses.

The all-category matrix must cover every category as sole-enabled, every refusal path, Quiz with Mission on/off, Tribunal with typed nickname, Superprize dependencies, complete/reject/recover Legacy succession, all-card refusal, and reload at every durable state. Repeat core flows offline after one controlled online reload.

- [ ] **Step 5: Run update/PWA/full-flow tests**

Run:

```bash
npm test --workspace @cacurapalooza/web -- updatePolicy.test.ts
npm run build --workspace @cacurapalooza/web
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit --grep "service worker controls offline reload|all categories|offline participant"
```

Expected: PASS; the built worker controls the second load and every named participant matrix completes.

- [ ] **Step 6: Write failing performance-probe tests**

Test p95 touch latency from 30 samples, cached startup duration, reveal/cascade timers, consecutive slow-frame counting, and reduced-motion completion.

- [ ] **Step 7: Run performance-probe tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- PerformanceProbe.test.ts`

Expected: FAIL because the probe does not exist.

- [ ] **Step 8: Implement emulated and on-device rehearsal diagnostics**

`PerformanceProbe.ts` uses `performance.now`, pointer-event acknowledgment marks, and `requestAnimationFrame`. The PIN-protected development-only rehearsal screen reports explicit pass/fail for cached startup ≤3 seconds, touch feedback ≤100ms p95, cascade ≤20 seconds, each reveal ≤8 seconds, skip exposure after one second, and no more than five consecutive frames below 30fps. WebKit tests also assert portrait/landscape layout, 8px target spacing, touch-only operation, keyboard nickname/custom-Legacy input, reduced motion, and no horizontal overflow.

- [ ] **Step 9: Run the Phase 2 gate**

Run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run verify:bundle --workspace @cacurapalooza/web
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit
```

Expected: every command exits 0; all four sole-category modes and offline participant flows pass.

- [ ] **Step 10: Open an ephemeral HTTPS preview for the physical iPad**

On the Windows development machine, run once:

```powershell
winget install --id Cloudflare.cloudflared --exact --silent
```

Then keep these two processes running in separate terminals:

Terminal 1:

```bash
npm run preview --workspace @cacurapalooza/web -- --host 127.0.0.1 --port 4173
```

Terminal 2, after Terminal 1 reports that port 4173 is ready:

```bash
cloudflared tunnel --url http://127.0.0.1:4173
```

Expected: `cloudflared` prints an ephemeral `https://*.trycloudflare.com` URL. Open that exact HTTPS URL in Safari on the iPad and add it to the Home Screen. This is a temporary rehearsal tunnel, not a permanent deployment.

- [ ] **Step 11: Commit**

```bash
git add package-lock.json apps/web
git commit -m "feat: ship offline participant pwa"
```

### Phase 2 completion checkpoint

- [ ] Run `npm test --workspace @cacurapalooza/domain`; expect every category, Superprize, Legacy, replay, and dependency test to pass.
- [ ] Run `npm test --workspace @cacurapalooza/web -- tribunalPrivacyIntegration`; expect no forbidden linkage fields.
- [ ] Run `npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit`; expect all participant, offline, accessibility, and performance scenarios to pass.
- [ ] Install the production bundle on the actual event iPad, load once online, enable airplane mode, reload under service-worker control, and complete one full offline round.
- [ ] On the actual event iPad, open the protected performance rehearsal and record PASS for cached startup ≤3 seconds, touch response ≤100ms p95 over 30 taps, cascade/reveal limits, reduced-motion completion, and the consecutive-frame threshold.
- [ ] On the actual event iPad, complete one round of each category in portrait and landscape using touch only, then enter a nickname and custom Legacy with the on-screen keyboard.
- [ ] Inspect participant screens once in bright ambient light and once in dim party lighting; record PASS only if all instructions, answers, disabled states, and operator confirmation controls remain readable.
- [ ] Run `git status --short`; expect no output after the final task commit.
- [ ] Proceed to `2026-07-30-cacurapalooza-03-operator-results-export.md`.
