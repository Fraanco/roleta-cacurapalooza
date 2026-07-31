# Cacurapalooza v2 Participant Experience Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the complete offline participant experience with equal-baseline spectacle, three wheel categories, objective and Ambos Quiz streaks, cumulative score, Teste Surpresa, Mission, Prize, Superprize, and Desafio Legado.

**Architecture:** Pure domain modules decide every activity and atomic event batch; React renders only committed projections. A shared spectacle system supplies consistent animation/accessibility contracts while each flow uses distinct choreography. Surprise pauses and resumes a durable underlying round without owning or redrawing it.

**Tech Stack:** React, TypeScript, framework-free domain package, Dexie coordinator, CSS custom properties, SVG, Web Animations API, Vitest, Testing Library, Playwright WebKit

---

## Chunk 1: Complete participant game and spectacle

### Task 1: Build the Cacurapalooza design and spectacle system

**Files:**
- Create: `apps/web/public/brand/cacurapalooza-logo.png`
- Create: `apps/web/public/brand/cacurapalooza-mood-reference.png`
- Create: `apps/web/public/brand/README.md`
- Create: `apps/web/src/styles/tokens.css`
- Create: `apps/web/src/styles/global.css`
- Create: `apps/web/src/styles/textures.css`
- Create: `apps/web/src/spectacle/SpectacleController.ts`
- Create: `apps/web/src/spectacle/useSpectacle.ts`
- Create: `apps/web/src/spectacle/ReducedMotionProvider.tsx`
- Create: `apps/web/src/spectacle/SkipAnimationButton.tsx`
- Create: `apps/web/src/spectacle/choreographies.ts`
- Test: `apps/web/src/spectacle/SpectacleController.test.ts`
- Test: `apps/web/src/spectacle/ReducedMotionProvider.test.tsx`
- Create: `apps/web/src/app/components/EventLogo.tsx`
- Create: `apps/web/src/app/components/PaperPanel.tsx`
- Create: `apps/web/src/app/components/ImpactButton.tsx`
- Create: `apps/web/src/app/components/PointCounter.tsx`
- Test: `apps/web/src/app/components/visualPrimitives.test.tsx`
- Modify: `apps/web/src/main.tsx`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Copy approved source assets into the web app**

Copy, without raster editing:

- `docs/superpowers/specs/assets/cacurapalooza-logo.png` → `apps/web/public/brand/cacurapalooza-logo.png`
- `docs/superpowers/specs/assets/cacurapalooza-mood-reference.png` → `apps/web/public/brand/cacurapalooza-mood-reference.png`

Record SHA-256 hashes in `apps/web/public/brand/README.md` so later optimization cannot silently replace the approved originals.

- [ ] **Step 2: Write failing token/accessibility tests**

Test forbidden white-on-white pairs, required palette roles, 20px participant body minimum, 48×48 targets, 8px target spacing, visible focus, and dark text on paper/light surfaces. Assert “Tudo que o Sol Toca” is absent from rendered copy and source content.

- [ ] **Step 3: Write failing spectacle lifecycle tests**

For every choreography kind—spin, upgrade, card, success, positive-failure, prize, surprise, reset—test start/finish/cancel, semantic-state independence, Skip hidden for 1 second then visible, maximum 8-second deadline, and reduced-motion equivalent.

- [ ] **Step 4: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- Spectacle ReducedMotion visualPrimitives`

Expected: FAIL because tokens/components/controller do not exist.

- [ ] **Step 5: Implement shared visual primitives**

Use CSS variables for primitive→semantic→component colors, type, space, borders, shadow, and motion. Keep texture overlays behind text. `SpectacleController` consumes an injected clock/animation driver and resolves a Promise; it never writes domain state.

- [ ] **Step 6: Run and commit**

```bash
npm test --workspace @cacurapalooza/web -- Spectacle ReducedMotion visualPrimitives
git add apps/web/public/brand apps/web/src/styles apps/web/src/spectacle apps/web/src/app/components apps/web/src/main.tsx apps/web/src/app/App.tsx
git commit -m "feat: add cacurapalooza spectacle system"
```

### Task 2: Implement the wheel, upgrade cascade, and cards

**Files:**
- Create: `packages/domain/src/cascade/prepareRoundOffer.ts`
- Create: `packages/domain/src/cascade/resolveModifierEligibility.ts`
- Create: `packages/domain/src/surprise/appendScheduledPresentation.ts`
- Modify: `packages/domain/src/round/completeSpin.ts`
- Test: `packages/domain/src/cascade/prepareRoundOffer.test.ts`
- Test: `packages/domain/src/round/completeSpinCheckpoint.test.ts`
- Modify: `packages/domain/src/index.ts`
- Create: `apps/web/src/app/components/wheel/CacuraWheel.tsx`
- Create: `apps/web/src/app/components/wheel/WheelSegment.tsx`
- Create: `apps/web/src/app/components/cascade/UpgradeReveal.tsx`
- Create: `apps/web/src/app/components/cards/ActivityCard.tsx`
- Create: `apps/web/src/app/components/cards/CardOffer.tsx`
- Create: `apps/web/src/app/ParticipantFlowRouter.tsx`
- Test: `apps/web/src/app/ParticipantFlowRouter.test.tsx`
- Test: `apps/web/src/app/components/wheel/CacuraWheel.test.tsx`
- Test: `apps/web/src/app/components/cards/CardOffer.test.tsx`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing offer-domain tests**

Cover three-category weights, max twice consecutively, single-category repeated visual segments/deterministic outcome, Premium two-card benefit, Superprize boundary, and dependency filtering. Enforce transaction boundaries: completing Spin emits `wheel_spun`/`category_revealed`/`upgrade_applied` together and also `surprise_quiz_presented` in that same batch when the committed first checkpoint applies; Mission/Prize offer generation is a later command; one `CHOOSE_QUIZ_SUBJECT` decision rejects an invalid subject and atomically emits `quiz_subject_selected` plus `cards_presented` without requiring a prior subject event. Every offer contains two distinct category **content IDs** plus active Legacy ID, eligibility digest, and reserved Surprise question exclusion.

- [ ] **Step 2: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- prepareRoundOffer.test.ts completeSpinCheckpoint.test.ts`

Expected: FAIL because integrated offer preparation does not exist.

- [ ] **Step 3: Implement the integrated pure decision**

Compose Phase-1 primitives without duplicating their math. `appendScheduledPresentation` only appends the already-reserved `surprise_quiz_presented` event when the command owns the scheduled checkpoint; it performs no draw and is reusable by later card-selection decisions. Return event-ready payloads only; rendering labels/angles stay in the web layer.

- [ ] **Step 4: Write failing wheel/card UI tests**

Require touch activation, only enabled category labels, single-category visual repetition, committed landing label, upgrade benefit copy, two visible teaser cards, hidden Legacy, Skip after one second, reduced motion, and recovery directly to committed cards after reload.

- [ ] **Step 5: Run UI tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- CacuraWheel CardOffer ParticipantFlowRouter`

Expected: FAIL because wheel/cards/router do not exist.

- [ ] **Step 6: Implement equal-baseline spectacle and projection router**

The spin, upgrade, and card reveal each use full Cacurapalooza/Temu choreography. `ParticipantFlowRouter` maps committed projections to the next screen; components never navigate themselves. A skipped animation advances presentation only after the underlying event batch already exists.

- [ ] **Step 7: Run and commit**

```bash
npm test --workspace @cacurapalooza/domain -- prepareRoundOffer.test.ts completeSpinCheckpoint.test.ts
npm test --workspace @cacurapalooza/web -- CacuraWheel CardOffer ParticipantFlowRouter
git add packages/domain apps/web/src/app/components apps/web/src/app/ParticipantFlowRouter.tsx apps/web/src/app/ParticipantFlowRouter.test.tsx apps/web/src/app/App.tsx
git commit -m "feat: add wheel upgrade and card cascade"
```

### Task 3: Implement objective Quiz streaks and cumulative score

**Files:**
- Create: `packages/domain/src/quiz/selectObjectiveQuestion.ts`
- Create: `packages/domain/src/quiz/selectQuizCard.ts`
- Create: `packages/domain/src/quiz/answerObjectiveQuestion.ts`
- Create: `packages/domain/src/quiz/endQuizStreak.ts`
- Create: `packages/domain/src/score/awardQuizPoint.ts`
- Create: `packages/domain/src/score/projectScore.ts`
- Test: `packages/domain/src/quiz/objectiveQuizFlow.test.ts`
- Test: `packages/domain/src/score/scoreFlow.test.ts`
- Modify: `packages/domain/src/index.ts`
- Create: `apps/web/src/app/screens/QuizSubjectScreen.tsx`
- Create: `apps/web/src/app/components/quiz/ObjectiveQuizQuestion.tsx`
- Create: `apps/web/src/app/components/quiz/QuizStreakHeader.tsx`
- Create: `apps/web/src/app/components/quiz/QuizEnding.tsx`
- Test: `apps/web/src/app/components/quiz/ObjectiveQuizQuestion.test.tsx`
- Create: `apps/web/src/domain/commitQuizTransaction.ts`
- Test: `apps/web/src/domain/commitQuizTransaction.test.ts`
- Modify: `apps/web/src/app/ParticipantFlowRouter.tsx`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing objective-domain tests**

For Franco/Lustri, assert two starting cards; selecting one uses `selectQuizCard` to atomically emit `card_selected`, ordinal-1 `quiz_question_presented`, and optional second-checkpoint `surprise_quiz_presented`; then assert correct answer + named point + next question in one batch, anonymous correct answer without point, deterministic cycling without immediate repetition, wrong answer + streak end, desist + streak end, retained points, exact explanation, and no Mission handoff.

- [ ] **Step 2: Write failing score tests**

Cover exact NFC/Unicode-space/pt-BR normalization, same-key accumulation, latest display casing, one point per valid earning event, duplicate command/answer rejection, anonymous exclusion, and stable first-achieved ordering for tied totals.

- [ ] **Step 3: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- objectiveQuizFlow scoreFlow`

Expected: FAIL on missing Quiz/score modules.

- [ ] **Step 4: Implement pure domain decisions**

The domain returns complete structural/semantic batches. Keep persistence and routing out of this step.

- [ ] **Step 5: Write failing adapter, UI, and router tests**

Test `commitQuizTransaction` through the real Phase-1 coordinator and prove that a score cannot append separately from its answer. Test subject selection, card teaser without answer leak, large answer targets, correct explanation/point spectacle/next question, wrong positive ending, always-visible Desistir, anonymous wording, Finish as a separate `round_completed` command, and projection-driven routing after reload.

- [ ] **Step 6: Run UI/integration tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- ObjectiveQuizQuestion commitQuizTransaction ParticipantFlowRouter`

Expected: FAIL because the objective flow is not routed through the real coordinator.

- [ ] **Step 7: Implement coordinator adapter and UI/router integration, then run**

`commitQuizTransaction` submits the complete semantic batch through the Phase-1 coordinator; it never writes a score independently.

```bash
npm test --workspace @cacurapalooza/domain -- objectiveQuizFlow scoreFlow
npm test --workspace @cacurapalooza/web -- ObjectiveQuizQuestion commitQuizTransaction ParticipantFlowRouter
```

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add packages/domain apps/web/src/app/screens apps/web/src/app/components/quiz apps/web/src/domain apps/web/src/app/ParticipantFlowRouter.tsx apps/web/src/app/App.tsx
git commit -m "feat: add objective quiz streaks and score"
```

### Task 4: Implement Ambos voting, percentages, and five-first-vote cap

**Files:**
- Create: `packages/domain/src/quiz/selectBothQuestion.ts`
- Create: `packages/domain/src/quiz/castBothVote.ts`
- Create: `packages/domain/src/quiz/projectBothVotes.ts`
- Modify: `packages/domain/src/quiz/selectQuizCard.ts`
- Test: `packages/domain/src/quiz/bothQuizFlow.test.ts`
- Modify: `packages/domain/src/index.ts`
- Create: `apps/web/src/app/components/quiz/BothQuizQuestion.tsx`
- Create: `apps/web/src/app/components/quiz/PercentageReveal.tsx`
- Test: `apps/web/src/app/components/quiz/BothQuizQuestion.test.tsx`
- Test: `apps/web/src/domain/bothVoteAtomicity.test.ts`
- Modify: `apps/web/src/app/ParticipantFlowRouter.tsx`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing post-vote result tests**

Table-test:

- Selecting an Ambos card delegates ordinal-1 selection to the Ambos policy and keeps `card_selected`, `quiz_question_presented`, and optional second-checkpoint presentation atomic.
- First vote → selected option 100%, leader, point, count 1.
- Existing `1–0`, vote minority → resulting `1–1`, tied leader, point.
- Existing `2–0`, vote minority → resulting `2–1`, minority, exact ending copy.
- Three-way tie uses canonical option order for largest-remainder percentage allocation and all max-count options are leaders.
- Displayed integer percentages always total 100.
- Named vote stores nickname; anonymous vote omits it and earns no point.

- [ ] **Step 2: Write failing selection/cap tests**

Prefer eligible voted questions, exclude the reserved Surprise ID and recent window, relax oldest-first, then use unvoted questions. The answer that increments `firstVoteSuccessCount` to 5 awards its point and atomically ends the ordinary streak even when voted questions remain. No sixth unvoted question is offered.

- [ ] **Step 3: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- bothQuizFlow`

Expected: FAIL on missing Ambos flow.

- [ ] **Step 4: Implement pure selection/vote decisions**

Recompute pre/post counts from projection; never trust UI-supplied totals/leaders. Emit canonical counts, leaders, prior total, first-vote flag, optional point, next question or terminal event.

- [ ] **Step 5: Write failing atomicity/UI tests**

Inject failure before every store write and assert no partial vote/point/count/streak. UI must show percentages only after commit, animate all bars together, celebrate leader/tie, display the exact minority sentence, expose Desistir, and Finish separately.

- [ ] **Step 6: Run UI/integration tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- BothQuizQuestion bothVoteAtomicity ParticipantFlowRouter`

Expected: FAIL because Ambos screens are not connected to the committed projection.

- [ ] **Step 7: Implement, run, and commit**

```bash
npm test --workspace @cacurapalooza/domain -- bothQuizFlow
npm test --workspace @cacurapalooza/web -- BothQuizQuestion bothVoteAtomicity ParticipantFlowRouter
git add packages/domain apps/web/src/app/components/quiz apps/web/src/domain apps/web/src/app/ParticipantFlowRouter.tsx apps/web/src/app/App.tsx
git commit -m "feat: add ambos majority quiz"
```

### Task 5: Integrate Teste Surpresa with every checkpoint-owning command

**Files:**
- Modify: `packages/domain/src/surprise/appendScheduledPresentation.ts`
- Create: `packages/domain/src/surprise/resolveSurprise.ts`
- Modify: `packages/domain/src/round/completeSpin.ts`
- Modify: `packages/domain/src/quiz/selectQuizCard.ts`
- Create: `packages/domain/src/mission/selectMissionCard.ts`
- Modify: `packages/domain/src/round/selectPrizeCard.ts`
- Create: `packages/domain/src/legacy/selectLegacyCard.ts`
- Test: `packages/domain/src/surprise/surpriseFlow.test.ts`
- Test: `packages/domain/src/surprise/surpriseCheckpointComposition.test.ts`
- Modify: `packages/domain/src/index.ts`
- Create: `apps/web/src/app/components/surprise/SurpriseInterruption.tsx`
- Create: `apps/web/src/app/components/surprise/SurpriseQuestion.tsx`
- Create: `apps/web/src/app/components/surprise/ResumeTransition.tsx`
- Test: `apps/web/src/app/components/surprise/SurpriseFlow.test.tsx`
- Create: `apps/web/src/domain/commitSurpriseResolution.ts`
- Test: `apps/web/src/domain/commitSurpriseResolution.test.ts`
- Modify: `apps/web/src/app/ParticipantFlowRouter.tsx`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing Surprise state tests**

Cover first-participation eligibility; prior completed/abandoned with/without Surprise; Quiz-disabled ineligibility; trigger draw 24/25; both checkpoint draw boundaries; one reservation; no two consecutive settled rounds; and no redraw after reload. Table-test every checkpoint owner: `completeSpin` appends presentation only for the first checkpoint; `selectQuizCard`, `selectMissionCard`, `selectPrizeCard`, and `selectLegacyCard` append it only for the second checkpoint. Each card selector commits `card_selected` plus its category-specific initial/reveal event and optional presentation in one structural batch.

- [ ] **Step 2: Write failing resolution/resume tests**

For both checkpoints, answer leader/minority/anonymous/first vote. Assert atomic vote/optional point/resolution, first-vote count goes from 0 to at most 1, and reserved ID never appears in underlying Quiz. The first checkpoint resumes committed category/modifier with **no** cards or selection yet; the second resumes committed category/modifier/cards/selected card/Legacy. Add the cross-flow case where Surprise supplies first-vote success 1, the underlying category becomes Ambos, four more first votes award points, and the fourth ordinary answer (total 5) terminates the streak.

- [ ] **Step 3: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- surpriseFlow surpriseCheckpointComposition`

Expected: FAIL on missing present/resolve decisions.

- [ ] **Step 4: Implement pure Surprise decisions**

`appendScheduledPresentation` is composed inside each checkpoint-owning decision; there is no standalone presentation command. `resolveSurprise` delegates post-vote majority math to the Ambos module and never emits category/card/upgrade replacement events. Keep the coordinator adapter out of this step.

- [ ] **Step 5: Write failing adapter, choreography, and router tests**

Test `commitSurpriseResolution` through the real coordinator, including injected write failure with no partial vote/point/resolution. Assert there is no API that commits `surprise_quiz_presented` independently. Require frozen prior composition, high-contrast invasive alert, exact “TESTE SURPRESA CACURA”, `3 · 2 · 1`, question, synchronized bars, leader/minority feedback, restoration, and projection-driven resume after reload. Skip appears after one second. Reduced motion uses short static alert without flashes but identical semantic result.

- [ ] **Step 6: Run UI/integration tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- SurpriseFlow commitSurpriseResolution ParticipantFlowRouter`

Expected: FAIL because Surprise choreography and projection routing are not integrated.

- [ ] **Step 7: Implement coordinator adapter and UI/router integration, then run**

```bash
npm test --workspace @cacurapalooza/domain -- surpriseFlow surpriseCheckpointComposition
npm test --workspace @cacurapalooza/web -- SurpriseFlow commitSurpriseResolution ParticipantFlowRouter
```

- [ ] **Step 8: Commit**

```bash
git add packages/domain apps/web/src/app/components/surprise apps/web/src/domain apps/web/src/app/ParticipantFlowRouter.tsx apps/web/src/app/App.tsx
git commit -m "feat: add surprise ambos interruptions"
```

### Task 6: Complete Mission and Prize participant flows

**Files:**
- Create: `packages/domain/src/mission/submitMission.ts`
- Create: `packages/domain/src/mission/resolveMission.ts`
- Modify: `packages/domain/src/mission/selectMissionCard.ts`
- Test: `packages/domain/src/mission/missionFlow.test.ts`
- Modify: `packages/domain/src/round/resolvePrize.ts`
- Test: `packages/domain/src/round/prizeAlternatives.test.ts`
- Modify: `packages/domain/src/index.ts`
- Create: `apps/web/src/app/components/activities/MissionActivity.tsx`
- Create: `apps/web/src/app/components/activities/MissionValidation.tsx`
- Create: `apps/web/src/app/components/activities/PrizeActivity.tsx`
- Test: `apps/web/src/app/components/activities/MissionActivity.test.tsx`
- Test: `apps/web/src/app/components/activities/PrizeActivity.test.tsx`
- Modify: `apps/web/src/app/ParticipantFlowRouter.tsx`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing Mission/Prize tests**

Cover Mission card selection as one batch containing `card_selected` plus optional second-checkpoint `surprise_quiz_presented`, followed only after resume by self/operator validation, media/recipient/WhatsApp confirmation, third-party consent, alcohol-free equal-status alternative, completion/rejection/substitution/refusal, Prize reveal before announcement, explicit accept/equivalent, and one-card refusal retaining modifier. Reassert Prize selection contains `card_selected`, `instant_prize_revealed`, and optional presentation atomically.

- [ ] **Step 2: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- missionFlow prizeAlternatives`

Expected: FAIL on missing Mission decisions/full alternatives.

- [ ] **Step 3: Implement pure decisions**

No media capture or inventory state. Operator confirmation fields come from protected commands but use the same coordinator/event validation.

- [ ] **Step 4: Write failing UI/router tests**

Require equal visual weight for alcohol/non-alcohol choices, clear WhatsApp recipient, consent prompt, operator handoff, spectacular positive completion/rejection/refusal, and remaining-card return.

- [ ] **Step 5: Run UI tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- MissionActivity PrizeActivity ParticipantFlowRouter`

Expected: FAIL because full Mission/Prize components are not routed.

- [ ] **Step 6: Implement UI/router integration**

All participant/operator validation buttons dispatch coordinator commands; committed projection state selects validation, remaining-card, or celebration screens.

- [ ] **Step 7: Run and commit**

```bash
npm test --workspace @cacurapalooza/domain -- missionFlow prizeAlternatives
npm test --workspace @cacurapalooza/web -- MissionActivity PrizeActivity ParticipantFlowRouter
git add packages/domain apps/web/src/app/components/activities apps/web/src/app/ParticipantFlowRouter.tsx apps/web/src/app/App.tsx
git commit -m "feat: complete mission and prize flows"
```

### Task 7: Implement Desafio Legado and suggestion succession

**Files:**
- Modify: `packages/domain/src/legacy/selectLegacyCard.ts`
- Create: `packages/domain/src/legacy/refuseLegacy.ts`
- Create: `packages/domain/src/legacy/completeLegacy.ts`
- Create: `packages/domain/src/legacy/refreshSuggestions.ts`
- Create: `packages/domain/src/legacy/proposeSuccessor.ts`
- Create: `packages/domain/src/legacy/reviewSuccessor.ts`
- Test: `packages/domain/src/legacy/legacyFlow.test.ts`
- Modify: `packages/domain/src/index.ts`
- Create: `apps/web/src/app/components/legacy/LegacyActivity.tsx`
- Create: `apps/web/src/app/components/legacy/LegacySuccessor.tsx`
- Test: `apps/web/src/app/components/legacy/LegacyFlow.test.tsx`
- Create: `apps/web/src/domain/commitLegacyTransaction.ts`
- Test: `apps/web/src/domain/commitLegacyTransaction.test.ts`
- Modify: `apps/web/src/app/ParticipantFlowRouter.tsx`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing invariant tests**

Cover one active seed; hidden text; atomic `card_selected` + `legacy_revealed` + optional second-checkpoint `surprise_quiz_presented`; exact Surprise resume into the already-selected Legacy activity; refusal retaining active challenge; completion + revision-1 three distinct suggestion IDs; refresh commits next revision before display; system activation; custom propose/reject/approve; blocking sentinel; participant departure fallback; and modifier resolution only on confirmed completion.

- [ ] **Step 2: Write failing all-cards refusal test**

Starting with two already-refused category cards, refuse Legacy and assert one transaction writes `legacy_refused`, `round_abandoned(reason=all_cards_refused)`, and pending `superprize_resolved(refused)`. No card remains selectable.

- [ ] **Step 3: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- legacyFlow`

Expected: FAIL on missing Legacy decisions.

- [ ] **Step 4: Implement pure Legacy decisions**

Return complete event-ready batches without persistence. Every suggestion set is defined before render, and `LEGACY_SUCCESSOR_PENDING` blocks `START_ROUND` at the domain boundary.

- [ ] **Step 5: Write failing adapter, UI/reload, and router tests**

Test `commitLegacyTransaction` through the real coordinator, including injected write failures with no partial completion/suggestion/modifier result. Test hidden/safety teaser, reveal/refuse, exact remaining cards, validation, suggestion refresh, keyboard custom text, operator review handoff, reload at each pending state, positive succession celebration, and projection-driven routing.

- [ ] **Step 6: Run UI/integration tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- LegacyFlow commitLegacyTransaction ParticipantFlowRouter`

Expected: FAIL because Legacy states are not routed in the runnable app.

- [ ] **Step 7: Implement coordinator adapter and UI/router integration, run, and commit**

The adapter submits each complete batch through the Phase-1 coordinator. Reload reads the latest committed suggestion-set revision; UI state never substitutes for journal state.

```bash
npm test --workspace @cacurapalooza/domain -- legacyFlow
npm test --workspace @cacurapalooza/web -- LegacyFlow commitLegacyTransaction ParticipantFlowRouter
git add packages/domain apps/web/src/app/components/legacy apps/web/src/domain apps/web/src/app/ParticipantFlowRouter.tsx apps/web/src/app/App.tsx
git commit -m "feat: add desafio legado succession"
```

### Task 8: Close Superprize/refusal invariants across every activity

**Files:**
- Create: `packages/domain/src/superprize/resolveSuperprize.ts`
- Test: `packages/domain/src/superprize/superprizeFlow.test.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `apps/web/src/journal/validateSemanticBatch.ts`
- Test: `apps/web/src/domain/superprizeAtomicity.test.ts`
- Create: `apps/web/src/app/components/cascade/SuperprizeOverlay.tsx`
- Test: `apps/web/src/app/components/cascade/SuperprizeOverlay.test.tsx`
- Modify: `apps/web/src/app/ParticipantFlowRouter.tsx`
- Modify: `apps/web/src/app/App.tsx`

- [ ] **Step 1: Write failing cross-category matrix**

For each category/Legacy, test modifier pending across single refusal and exactly one terminal resolution: Quiz answered terminal=`completed`, Quiz desist=`refused`, Mission result mapping, Prize accept/equivalent=`completed/substituted`, Legacy completion=`completed`, all-card/operator/technical abandonment=`refused`. Terminal state with pending/duplicate modifier must fail semantic validation.

- [ ] **Step 2: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/domain -- superprizeFlow && npm test --workspace @cacurapalooza/web -- superprizeAtomicity`

Expected: FAIL on incomplete cross-category closure.

- [ ] **Step 3: Implement one resolution decision and shared UI overlay**

Underlying activities provide status/reward facts; the shared module validates and emits one resolution. Overlay augments celebration but never hides safety alternatives or changes Legacy text.

- [ ] **Step 4: Write failing routed-overlay tests**

Mount the real participant router at every pending/resolved modifier projection and require exactly one overlay, correct underlying screen, reload stability, and no participant path that reaches Idle with a pending modifier.

- [ ] **Step 5: Run routed-overlay tests and verify failure**

Run: `npm test --workspace @cacurapalooza/web -- SuperprizeOverlay ParticipantFlowRouter`

Expected: FAIL until overlay/projection integration exists.

- [ ] **Step 6: Implement routing, run, and commit**

```bash
npm test --workspace @cacurapalooza/domain -- superprizeFlow
npm test --workspace @cacurapalooza/web -- superprizeAtomicity SuperprizeOverlay ParticipantFlowRouter
git add packages/domain apps/web/src/journal apps/web/src/domain apps/web/src/app/components/cascade apps/web/src/app/ParticipantFlowRouter.tsx apps/web/src/app/App.tsx
git commit -m "feat: enforce superprize lifecycle"
```

### Task 9: Add participant iPad E2E, accessibility, and performance gates

**Files:**
- Create: `apps/web/playwright.config.ts`
- Create: `apps/web/.env.e2e`
- Create: `apps/web/e2e/participant-flows.spec.ts`
- Create: `apps/web/e2e/quiz-score.spec.ts`
- Create: `apps/web/e2e/surprise.spec.ts`
- Create: `apps/web/e2e/legacy.spec.ts`
- Create: `apps/web/e2e/display-readability.spec.ts`
- Create: `apps/web/e2e/reload-matrix.spec.ts`
- Create: `apps/web/e2e/pwa-offline.spec.ts`
- Create: `apps/web/e2e/fixtures/testApp.ts`
- Create: `apps/web/src/testHarness/installE2EHarness.ts`
- Create: `apps/web/src/testHarness/TestDrawPort.ts`
- Create: `apps/web/src/pwa/registerServiceWorker.ts`
- Create: `apps/web/src/sw.ts`
- Create: `apps/web/src/performance/PerformanceProbe.ts`
- Test: `apps/web/src/performance/PerformanceProbe.test.ts`
- Create: `scripts/verify-production-bundle.mjs`
- Modify: `apps/web/vite.config.ts`
- Modify: `apps/web/src/main.tsx`
- Modify: `apps/web/package.json`
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Install Playwright/PWA tooling and WebKit**

Run:

```bash
npm install -D --workspace @cacurapalooza/web @playwright/test vite-plugin-pwa workbox-core workbox-precaching workbox-routing
npm exec playwright install webkit
```

Add exact scripts:

- `build:e2e`: Vite mode `e2e`, output `dist-e2e`.
- `preview:e2e`: serve `dist-e2e` at `127.0.0.1:4173` with `strictPort`.
- `e2e`: Playwright test.
- `verify:bundle`: inspect production `dist` and fail on test globals/fixture IDs.

- [ ] **Step 2: Write failing critical E2E**

Cover every category, sole-category mode, named/anonymous score, objective streak, post-vote tie/minority/100%, five-first-vote cap, both Surprise checkpoints/non-consecutive rule, Mission/Prize alternatives, Legacy succession, every refusal path, all-cards abandonment, Superprize matrix, and reload at every durable state.

- [ ] **Step 3: Define executable isolated test harness and server**

`playwright.config.ts` defines the exact projects `ipad-webkit-portrait` and `ipad-webkit-landscape`, both using one `webServer` command:

```text
npm run build:e2e --workspace @cacurapalooza/web && npm run preview:e2e --workspace @cacurapalooza/web
```

Set `VITE_APP_BUILD_ID=e2e-participant-build` in `.env.e2e`; this one compile-time build ID is shared by the entire built artifact and cannot be changed by the harness. Use URL `http://127.0.0.1:4173`, `reuseExistingServer:false`, and one worker for journal-sensitive suites. `testApp` creates a fresh browser context and unique session ID per test, then resets/seeds only that session inside the build-isolated runtime database.

In `main.tsx`, a compile-time `import.meta.env.MODE === 'e2e'` branch dynamically imports the harness. The harness exposes `window.__CACURA_E2E__` only in `dist-e2e`, injects queued integer draws through `TestDrawPort`, and seeds/resets sessions only through public `SessionRepository`/coordinator commands. Tests never insert Dexie rows directly. Production `dist` must contain neither the global name, harness chunk, fictional fixture IDs, nor deterministic draw port.

- [ ] **Step 4: Write failing local PWA/offline tests**

Configure `vite-plugin-pwa` in `injectManifest` mode. The Phase-2 worker precaches the current static shell/content, uses mount-relative URLs, and provides offline navigation for the current build. Test install/ready, one controlled online reload, browser offline, cold reload into every committed participant state, and recovery after returning online. Nested launcher/build scopes remain Phase 4.

- [ ] **Step 5: Run E2E/PWA tests and verify failure**

Run:

```bash
npm run build:e2e --workspace @cacurapalooza/web
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit-portrait
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit-landscape
```

Expected: FAIL because harness routing, service worker, or complete flows are not yet wired.

- [ ] **Step 6: Implement test harness, local PWA, and evidenced fixes**

Implement only behavior required by failing tests. Register the worker after app bootstrap; never let cache state drive domain semantics. Keep deterministic hooks absent from a normal production build.

- [ ] **Step 7: Add readability/performance assertions**

Check computed contrast/size/spacing, no horizontal overflow, both orientations, touch-only flow, focus, reduced motion, Skip timing, cached startup ≤3s, pointer acknowledgment ≤100ms p95, normal cascade ≤20s, each reveal ≤8s, Surprise question interactive in approximately 3–4s, and no more than five consecutive frames below 30fps.

- [ ] **Step 8: Run the full production and E2E gates**

Run:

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

- [ ] **Step 9: Commit**

```bash
git add apps/web/e2e apps/web/playwright.config.ts apps/web/.env.e2e apps/web/package.json package.json package-lock.json apps/web/vite.config.ts apps/web/src/performance apps/web/src/testHarness apps/web/src/pwa apps/web/src/sw.ts apps/web/src/main.tsx apps/web/src/app scripts/verify-production-bundle.mjs packages/domain
git commit -m "test: verify participant experience on ipad"
```

### Phase 2 completion checkpoint

- [ ] Working tree is clean and all root/Playwright gates pass.
- [ ] All major participant transitions meet the same spectacle baseline; Surprise differs by interruption choreography only.
- [ ] No white-on-white, hover-only, motion-only, or undersized participant control remains.
- [ ] Franco/Lustri continues until wrong/desist; Ambos uses after-vote leaders and exact minority copy.
- [ ] Score accumulates by normalized nickname; anonymous answers affect aggregates without individual points.
- [ ] Surprise never changes the underlying category/card/modifier/Legacy and never appears consecutively.
- [ ] Exactly five first-vote successes end an ordinary Ambos streak.
- [ ] No terminal round retains a pending Superprize.
- [ ] Every participant state survives reload from IndexedDB while offline.
