# Cacurapalooza One-Night MVP Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete single-iPad Cacurapalooza party app as a static GitHub Pages site with spectacular interactions, simple atomic local persistence, JSON backup/restore, and no multi-build or multi-writer infrastructure.

**Architecture:** Use one React/Vite application and one IndexedDB key containing a validated `PartyState` snapshot. Keep the current participant flow ephemeral so refresh restarts only that participant; every confirmed answer, vote, mission, prize, challenge result, score, and terminal participation count is written atomically before celebration. Pure game-rule functions remain separate from React, while a small repository owns persistence and backup replacement.

**Tech Stack:** React, TypeScript, Vite, Vitest, Testing Library, Zod, `idb-keyval`, `fake-indexeddb`, plain CSS animations, `vite-plugin-pwa`.

**Source spec:** `docs/superpowers/specs/2026-08-02-cacurapalooza-one-night-mvp-design.md`

---

## File structure

```text
package.json                         scripts and dependencies for one app
vite.config.ts                      GitHub Pages base and PWA generation
src/content/eventContent.ts         all editable questions, missions, prizes and copy
src/model/partyState.ts             Zod schemas and inferred persisted-state types
src/model/records.ts                constructors for ordinary history records
src/storage/PartyRepository.ts      one-key IndexedDB load/save/replace contract
src/storage/backup.ts               versioned JSON envelope and browser download helper
src/game/nickname.ts                nickname normalization
src/game/draw.ts                    category/surprise/content selection
src/game/objectiveQuiz.ts           Franco/Lustri answer decisions
src/game/bothQuiz.ts                Ambos counts, percentages and success decision
src/game/challenge.ts               Legacy attempt and successor update
src/app/usePartyFlow.ts              ephemeral participant state and durable action adapter
src/app/App.tsx                     screen routing and facilitator-panel entry
src/app/screens/*.tsx               one focused component per participant screen
src/app/facilitator/*.tsx           settings, ranking, backup/restore and reset
src/styles/*.css                    tokens, collage texture, layouts and animations
```

Do not create packages, a backend, an event journal, a launcher, a lease, build-specific databases, receipts, projections, migrations, CSV export, media storage, or WhatsApp integration.

---

## Chunk 1: Runnable shell and local state

### Task 1: Bootstrap one static React application

**Files:**
- Create: `package.json`
- Create: `package-lock.json`
- Create: `tsconfig.json`
- Create: `eslint.config.js`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/app/App.tsx`
- Create: `src/app/App.test.tsx`
- Create: `src/test/setup.ts`
- Create: `src/styles/tokens.css`
- Create: `src/styles/global.css`
- Copy: `docs/superpowers/specs/assets/cacurapalooza-logo.png` to `public/cacurapalooza-logo.png`
- Create with the image-generation skill from the official logo: `public/icon-192.png`
- Create with the image-generation skill from the official logo: `public/icon-512.png`
- Create with the image-generation skill from the official logo: `public/apple-touch-icon.png`
- Create: `.github/workflows/pages.yml`

- [ ] **Step 1: Bootstrap only the minimal test runner**

Create `package.json`, lockfile, TypeScript/Vite/Vitest configuration, `eslint.config.js`, `src/test/setup.ts`, and the empty `src/` directory. Install React, Vite, Vitest, Testing Library, jsdom, TypeScript, ESLint and the named runtime dependencies. Do not create `App` or production UI yet. Confirm `npm test -- --passWithNoTests` exits 0.

- [ ] **Step 2: Write the shell test**

Create `src/app/App.test.tsx` asserting that the initial render shows the Cacurapalooza logo, “VEM GIRAR”, a button named “Começar”, and no forbidden “Tudo que o Sol Toca” copy.

- [ ] **Step 3: Run the test and verify RED**

Run: `npm test -- App.test.tsx`

Expected: FAIL because `App` does not exist.

- [ ] **Step 4: Finish the minimal single-app toolchain**

Use one root package with these scripts:

```json
{
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "preview": "vite preview --host 0.0.0.0",
    "build": "tsc --noEmit && vite build",
    "test": "vitest run",
    "lint": "eslint . --max-warnings 0"
  }
}
```

Keep only the stack named in the header plus ESLint/TypeScript typings. Configure Vitest with `jsdom`, `fake-indexeddb/auto`, and Testing Library matchers. Configure Vite base as `/roleta-cacurapalooza/`. Configure the PWA manifest with name/short name, theme/background colors, `display: standalone`, relative `start_url`/scope, 192/512 icons, and Apple touch icon. Explicitly include the logo and every required public PNG in Workbox precaching using base-safe URLs. Do not add a router.

- [ ] **Step 5: Implement the minimal branded invitation shell**

Render the real logo, a high-contrast pink/yellow/orange invitation panel, and a large “Começar” button. Define CSS primitive variables for orange, red-orange, pink, yellow, blue, turquoise, lime, black, cream, spacing, borders, and shadows. White text may only use a dark or saturated background token.

- [ ] **Step 6: Add the minimal GitHub Pages workflow**

Trigger on pushes to `master` and manual dispatch. Declare minimal `contents: read`, `pages: write`, and `id-token: write` permissions plus Pages concurrency. A build job checks out, configures Pages, runs `npm ci`, `npm test`, `npm run lint`, `npm run build`, and uploads `dist`. A dependent deploy job uses the `github-pages` environment and the official deploy action. Do not create immutable build archives or a launcher.

- [ ] **Step 7: Verify and commit**

Run:

```powershell
npm test -- App.test.tsx
npm run lint
npm run build
```

Expected: all exit 0 and `dist/index.html` references `/roleta-cacurapalooza/` assets.

Commit: `chore: bootstrap one-night cacurapalooza app`

### Task 2: Add one validated local snapshot and JSON backup

**Files:**
- Create: `src/model/partyState.ts`
- Create: `src/model/partyState.test.ts`
- Create: `src/model/records.ts`
- Create: `src/storage/PartyRepository.ts`
- Create: `src/storage/PartyRepository.test.ts`
- Create: `src/storage/backup.ts`
- Create: `src/storage/backup.test.ts`

- [ ] **Step 1: Write failing state-schema tests**

Cover the default state and strict rejection of an unknown `schemaVersion`, unknown keys, empty enabled categories, malformed history records, and invalid 1–24 character nicknames. The state has these top-level fields only:

```ts
type PartyState = {
  schemaVersion: 1;
  settings: {
    enabledCategories: Array<'quiz' | 'mission' | 'prize'>;
    surpriseEnabled: boolean;
    reducedMotion: boolean;
  };
  completedParticipationCount: number;
  participations: TerminalParticipationRecord[];
  scores: Record<string, { displayNickname: string; points: number }>;
  objectiveAnswers: ObjectiveAnswerRecord[];
  bothVotes: BothVoteRecord[];
  missionResults: MissionResultRecord[];
  prizeResults: PrizeResultRecord[];
  challenge: { current: ChallengeSnapshot; attempts: ChallengeAttemptRecord[] };
  exportStatus: { confirmedAt: string | null; completedCount: number };
};
```

Every record contains `id`, ISO `createdAt`, `recordType`, normalized/display nickname, content ID/text snapshot, chosen value/result, and awarded points where relevant. `TerminalParticipationRecord` captures the main category, terminal reason, final result copy, and points earned during that participation; it is appended in the same save that increments `completedParticipationCount`.

- [ ] **Step 2: Verify schema tests RED**

Run: `npm test -- partyState.test.ts`

Expected: FAIL because the schema does not exist.

- [ ] **Step 3: Implement strict Zod schemas and default state**

Keep `schemaVersion` literally `1`. Default categories are all three enabled, Surprise is enabled, reduced motion is false, counts/histories are empty, and the current challenge comes from an injected content seed rather than an import cycle.

- [ ] **Step 4: Write failing repository tests**

With `fake-indexeddb`, cover absent state, save/load, whole-snapshot replacement, failed validation leaving the prior persisted snapshot intact, failed `set` leaving the prior persisted snapshot intact, and database/store names exactly `cacurapalooza` / `state` with key `party`.

- [ ] **Step 5: Run repository tests and verify RED**

Run: `npm test -- PartyRepository.test.ts`

Expected: FAIL because `PartyRepository` does not exist.

- [ ] **Step 6: Implement the one-key repository**

`PartyRepository` exposes only:

```ts
load(): Promise<PartyState | null>
save(next: PartyState): Promise<void>
replace(next: PartyState): Promise<void>
clear(): Promise<void>
```

Validate before every write and after every read. One `idb-keyval.set` replaces the whole state atomically. Do not add retry queues, receipts, sequence numbers, or caches.

- [ ] **Step 7: Write failing backup tests**

Cover a strict envelope `{ backupVersion: 1, exportedAt, state }`, JSON round-trip with accents, incompatible version rejection, unknown-key rejection, and confirmation updating `exportStatus` only after a separate explicit action.

- [ ] **Step 8: Run backup tests and verify RED**

Run: `npm test -- backup.test.ts`

Expected: FAIL because the backup helpers do not exist.

- [ ] **Step 9: Implement backup helpers**

Expose pure `serializeBackup`, `parseBackup`, and `markBackupConfirmed` functions plus a thin browser `downloadBackupFile`. Restore validates the entire envelope, asks UI confirmation, then calls one repository `replace`; it never merges.

- [ ] **Step 10: Verify and commit**

Run:

```powershell
npm test -- partyState PartyRepository backup
npm test
npm run lint
npm run build
```

Expected: all exit 0.

Commit: `feat: add simple local party state and backup`

---

## Chunk 2: Game rules and participant experience

### Task 3: Add editable content and pure game rules

**Files:**
- Create: `src/content/eventContent.ts`
- Create: `src/content/eventContent.test.ts`
- Create: `src/game/nickname.ts`
- Create: `src/game/nickname.test.ts`
- Create: `src/game/draw.ts`
- Create: `src/game/draw.test.ts`
- Create: `src/game/objectiveQuiz.ts`
- Create: `src/game/objectiveQuiz.test.ts`
- Create: `src/game/bothQuiz.ts`
- Create: `src/game/bothQuiz.test.ts`
- Create: `src/game/challenge.ts`
- Create: `src/game/challenge.test.ts`

- [ ] **Step 1: Write failing content validation tests**

Define stable IDs and development copy for at least: five Franco questions, five Lustri questions, eight Ambos questions, six common missions, six prizes, one initial challenge, and six next-challenge suggestions. Missions declare `kind: 'social' | 'photo' | 'video'`; event content includes one editable WhatsApp reminder used by photo/video missions. Validate unique IDs, correct answers for objective questions, no authored correct answer for Ambos, at least two options, and non-empty text. Mark the file clearly as development content requiring replacement.

- [ ] **Step 2: Verify content tests RED and implement the content module**

Run: `npm test -- eventContent.test.ts`

Expected: FAIL before implementation, then PASS after adding the single editable module.

- [ ] **Step 3: Write failing nickname tests**

Cover trim, collapsed whitespace, NFC normalization, case-insensitive keying with accents preserved, first accepted display spelling, empty/over-24 rejection, and score accumulation for repeat nicknames.

- [ ] **Step 4: Run nickname tests and verify RED**

Run: `npm test -- nickname.test.ts`

Expected: FAIL because nickname normalization does not exist.

- [ ] **Step 5: Implement nickname normalization**

Use locale-independent lowercase after NFC. Never strip accents or merge distinct accented/unaccented names.

- [ ] **Step 6: Write failing draw tests**

Inject a `number` in `[0, 1)` rather than calling `Math.random` inside rules. Cover category-only modes, disabled categories never selected, 25% Surprise boundary, Surprise disabled with Quiz disabled, no repeated question in one attempt, two distinct Prize choices, and Mission choices as exactly two common missions plus the challenge card.

- [ ] **Step 7: Run draw tests and verify RED**

Run: `npm test -- draw.test.ts`

Expected: FAIL because draw functions do not exist.

- [ ] **Step 8: Implement minimal draws**

Use uniform category selection among enabled categories and uniform content selection after recent IDs are filtered. If the remaining pool is empty, return an explicit exhaustion result. No weights UI is needed; optional content weights are deferred.

- [ ] **Step 9: Write failing objective Quiz tests**

Cover correct answer record + one point, wrong terminal record + completed-count increment, desist terminal action, no repeat, and exhaustion after all eligible questions. Wrong and desist outcomes must provide positive, non-punitive result copy for the celebration. Correct answers save immediately but do not increment completed count until a terminal action.

- [ ] **Step 10: Run objective tests and verify RED**

Run: `npm test -- objectiveQuiz.test.ts`

Expected: FAIL because objective Quiz decisions do not exist.

- [ ] **Step 11: Implement objective Quiz decisions**

Return a complete next `PartyState` and a small UI outcome. Use injected record ID and clock. Keep mutation immutable and do not persist inside the rule.

- [ ] **Step 12: Write failing Ambos tests**

Cover first vote as 100% success, existing majority, tied leaders, minority exact copy, integer percentages summing to 100, point awarding, main-attempt first-vote count reaching five as terminal, Surprise-majority and Surprise-minority both persisting the vote/outcome and remaining non-terminal, Surprise not consuming the cap, Surprise question exclusion, desist, and exhaustion.

- [ ] **Step 13: Run Ambos tests and verify RED**

Run: `npm test -- bothQuiz.test.ts`

Expected: FAIL because Ambos calculations do not exist.

- [ ] **Step 14: Implement Ambos calculations**

Derive counts and percentages from `state.bothVotes` plus the proposed vote. Ties at the maximum succeed. Use deterministic remainder distribution so displayed percentages sum to 100.

- [ ] **Step 15: Write failing challenge tests**

Cover failed attempt retaining the current challenge and successful attempt atomically appending the attempt plus replacing the challenge with a suggested or custom next text authored by the current nickname. Award zero points. Reject blank custom challenges and text over 160 characters.

- [ ] **Step 16: Run challenge tests and verify RED**

Run: `npm test -- challenge.test.ts`

Expected: FAIL because challenge decisions do not exist.

- [ ] **Step 17: Implement challenge decisions**

Keep the 1–160 character custom-text rule in one exported Zod schema shared with the UI.

- [ ] **Step 18: Verify and commit**

Run:

```powershell
npm test -- eventContent nickname draw objectiveQuiz bothQuiz challenge
npm test
npm run lint
npm run build
```

Expected: all exit 0.

Commit: `feat: add one-night game rules and content`

### Task 4: Build the complete durable participant flow

**Files:**
- Create: `src/app/usePartyFlow.ts`
- Create: `src/app/usePartyFlow.test.tsx`
- Create: `src/app/screens/InvitationScreen.tsx`
- Create: `src/app/screens/NicknameScreen.tsx`
- Create: `src/app/screens/WheelScreen.tsx`
- Create: `src/app/screens/SurpriseScreen.tsx`
- Create: `src/app/screens/CategoryChoiceScreen.tsx`
- Create: `src/app/screens/ObjectiveQuizScreen.tsx`
- Create: `src/app/screens/BothQuizScreen.tsx`
- Create: `src/app/screens/MissionScreen.tsx`
- Create: `src/app/screens/PrizeScreen.tsx`
- Create: `src/app/screens/ChallengeScreen.tsx`
- Create: `src/app/screens/CelebrationScreen.tsx`
- Create: `src/app/screens/RecoveryScreen.tsx`
- Create: `src/app/components/SaveErrorOverlay.tsx`
- Create: `src/app/participantFlow.integration.test.tsx`
- Modify: `src/app/App.tsx`

- [ ] **Step 1: Write the failing flow-controller tests**

Use an in-memory repository fake at the storage boundary. Cover:

- initial → nickname → wheel;
- only enabled categories appear on the wheel;
- at most one Surprise, before category reveal, then resume;
- Quiz subject cards are exactly Franco/Lustri/Ambos;
- correct objective answer persists before next question;
- objective wrong/desist/exhaustion persists terminal count before celebration;
- Ambos vote persists before percentages appear;
- every objective and Ambos terminal path atomically saves its answer/vote record when applicable, exactly one `TerminalParticipationRecord`, and the incremented count before celebration; desist/exhaustion must not fabricate an answer/vote;
- Mission result, terminal participation record, and completed count save together;
- Prize is terminal only after “Prêmio entregue!”, when its prize record, terminal participation record, and count save together;
- successful challenge waits for next text and saves attempt/replacement/terminal participation/count together;
- unsuccessful challenge saves its failed attempt/terminal participation/count together and retains the current challenge;
- Surprise-majority and Surprise-minority each save their vote/optional point, add no terminal participation/count, exclude the question, and resume the original reveal;
- save failure keeps the same screen and retry does not duplicate;
- reload creates a new ephemeral flow while repository records remain.

- [ ] **Step 2: Verify flow tests RED**

Run: `npm test -- usePartyFlow.test.tsx`

Expected: FAIL because the controller does not exist.

- [ ] **Step 3: Implement the ephemeral flow controller**

Use a small discriminated transient screen union. Its payload carries only what the current screen needs: nickname, selected category, Quiz subject/current question, selected Mission or Prize, seen question IDs, main Ambos first-vote count, Surprise question ID, participation starting score/current earned points, and pending save. Generate the next durable snapshot once per action, disable double taps, await `repository.save`, then transition. On failure retain the exact pending snapshot for retry. Do not persist this union.

- [ ] **Step 4: Implement screens one vertical slice at a time**

For each screen, first add the corresponding Testing Library assertion, see it fail, then add the component. Use semantic buttons, minimum 56px tap height, visible focus, and no white-on-white combinations. Photo/video missions render the editable WhatsApp reminder, but the app never opens/verifies WhatsApp or stores media. The challenge card hides the current text until selected. The facilitator confirms Mission/Challenge outcomes.

- [ ] **Step 5: Write the failing full-flow integration tests**

Cover one deterministic route for each category, Surprise-majority, Surprise-minority, a category-single mode, hidden challenge text before selection, unsuccessful Challenge retention, positive objective wrong/desist copy, and the exact Ambos minority copy. For every terminal reason—including objective wrong/desist/exhaustion, Ambos minority/five-first-vote/desist/exhaustion, Mission success/failure, Prize delivered, and Challenge success/failure—assert one atomic save contains the answer/vote/result record when applicable, exactly one terminal participation record, and the incremented count before celebration. Desist/exhaustion must not fabricate an answer/vote. Assert Surprise adds neither terminal record nor count.

- [ ] **Step 6: Run full-flow integration tests and verify RED**

Run: `npm test -- participantFlow.integration.test.tsx`

Expected: FAIL because App routing and durable startup are not connected.

- [ ] **Step 7: Implement App routing and durable startup**

`App` loads `PartyRepository` once. Missing state uses the content seed; invalid state renders `RecoveryScreen` with restore-only recovery and never clears automatically. A refresh always renders Invitation rather than reconstructing the previous transient screen.

- [ ] **Step 8: Verify and commit**

Run:

```powershell
npm test -- usePartyFlow participantFlow App
npm test
npm run lint
npm run build
```

Expected: all exit 0.

Commit: `feat: complete durable participant flow`

---

## Chunk 3: Facilitator, spectacle and release rehearsal

### Task 5: Add facilitator controls, backup UI and spectacular styling

**Files:**
- Create: `src/app/facilitator/FacilitatorPanel.tsx`
- Create: `src/app/facilitator/FacilitatorPanel.test.tsx`
- Create: `src/app/facilitator/RankingView.tsx`
- Create: `src/app/facilitator/BackupControls.tsx`
- Create: `src/app/facilitator/BackupControls.test.tsx`
- Modify: `src/app/screens/RecoveryScreen.tsx`
- Create: `src/app/components/SpectacleFrame.tsx`
- Create: `src/app/components/SpectacleFrame.test.tsx`
- Modify: `src/app/usePartyFlow.ts`
- Modify: `src/app/screens/WheelScreen.tsx`
- Modify: `src/app/screens/SurpriseScreen.tsx`
- Modify: `src/app/screens/CategoryChoiceScreen.tsx`
- Modify: `src/app/screens/CelebrationScreen.tsx`
- Create: `src/styles/collage.css`
- Create: `src/styles/animations.css`
- Modify: `src/styles/global.css`
- Modify: `src/app/App.tsx`
- Modify: `vite.config.ts`
- Create: `docs/event-rehearsal.md`

- [ ] **Step 1: Write failing facilitator tests**

Cover the discreet facilitator-panel entry from Invitation, enabling/disabling categories, rejection of the empty set, sole-category mode, Surprise disabled when Quiz is disabled, reduced motion, visible completed-participation count, last confirmed export, ranking order by points then first appearance, simple per-category result counts, and the backup reminder when `completedParticipationCount - exportStatus.completedCount >= 10`. The reminder remains visible through further participations until a newly confirmed backup advances `exportStatus.completedCount`.

- [ ] **Step 2: Run facilitator tests and verify RED**

Run: `npm test -- FacilitatorPanel.test.tsx`

Expected: FAIL because the facilitator panel does not exist.

- [ ] **Step 3: Implement facilitator settings and ranking**

Persist every settings change through the same repository. Keep the panel on the iPad; no PIN, user accounts, remote dashboard, or separate route. Require a two-step typed confirmation only for reset.

- [ ] **Step 4: Write failing backup/restore UI tests**

Cover download → “O arquivo foi salvo?” → confirmation update; cancel without update; failure while saving backup confirmation leaving `exportStatus` and UI unchanged; valid restore replacing all state after confirmation; incompatible/corrupt restore leaving current state intact; failed repository `replace` leaving current state/UI intact; reset blocked without the exact typed confirmation; and confirmed reset returning to a new seeded state.

- [ ] **Step 5: Run backup UI tests and verify RED**

Run: `npm test -- BackupControls.test.tsx`

Expected: FAIL because backup controls do not exist.

- [ ] **Step 6: Implement backup, restore and recovery UI**

Use the pure helpers from Task 2. Do not parse or merge records in components. On startup corruption, show only restore and diagnostic copy; never auto-clear.

- [ ] **Step 7: Write visual behavior tests**

In `SpectacleFrame.test.tsx`, assert every participant screen uses the shared spectacle frame, Skip is available during timed sequences, reduced motion replaces spin/explosion with a short transition that still renders the result feedback, logo alt text is present, and the forbidden phrase never renders. With a fixed preselected category/card/question, assert Skip finishes only the current animation and never calls a draw function or changes that selection.

- [ ] **Step 8: Run visual behavior tests and verify RED**

Run: `npm test -- SpectacleFrame.test.tsx`

Expected: FAIL because the shared spectacle component does not exist.

- [ ] **Step 9: Implement the Temu × Cacurapalooza system**

Use CSS only: paper texture via layered gradients, halftone dots, black offset borders, sticker shadows, starbursts, promotional ribbons, wheel spin, card flip, screen slam, coin/confetti particles, and full-screen Surprise takeover. Apply the real logo and palette. Keep ordinary transitions spectacular and make Surprise/reveal peaks larger. `usePartyFlow` commits each draw/selection before passing its fixed payload into `SpectacleFrame`; timed animation state lasts 1–3 seconds and Skip immediately resolves only that component state. Reduced motion uses a short fade/scale transition and preserves the same result copy/state feedback.

- [ ] **Step 10: Verify the offline artifact**

Run:

```powershell
npm test
npm run lint
npm run build
npm run preview
```

Use `npm run dev` separately for portrait and landscape visual iteration. Use the exact `npm run preview` production server for artifact verification: load `dist`, verify the generated service worker controls the page, and reload with network unavailable. Confirm all required assets render from `/roleta-cacurapalooza/` paths. After the branch is integrated and pushed, require the GitHub Pages workflow to pass, then open `https://fraanco.github.io/roleta-cacurapalooza/`, verify the same repository subpath, service-worker control, and offline reload on the actual iPad.

- [ ] **Step 11: Record the actual-iPad rehearsal checklist**

In `docs/event-rehearsal.md`, require this order: open/install the deployed build; verify workflow/URL/service worker; airplane-mode reload; run ten simulated participations across all categories, sole-category mode, Surprise, five-first-vote cap, challenge succession, save/reload between participants, backup download confirmation, destructive restore on rehearsal data, reduced motion, and bright-room readability; only after the rehearsal passes, freeze deployment and content until the party ends; finally seed/confirm the real starting state and download a fresh backup.

- [ ] **Step 12: Run the final gate and commit**

Run:

```powershell
npm test
npm run lint
npm run build
git diff --check
git status --short
```

Expected: tests/lint/build/diff-check exit 0; only intended files are staged before commit.

Commit: `feat: finish one-night cacurapalooza mvp`

### Final completion checkpoint

- [ ] The branch contains one React app, one IndexedDB database/key, and no complex v2 runtime modules.
- [ ] All three categories work independently and together.
- [ ] Objective and Ambos Quiz points accumulate by normalized nickname.
- [ ] Surprise resumes the main flow and never consumes the main first-vote cap.
- [ ] Every confirmed action persists before visual celebration.
- [ ] Refresh restarts the current participant while preserving confirmed records.
- [ ] JSON backup/restore and the 10-participation reminder work.
- [ ] The deployed artifact loads from the GitHub Pages repository subpath and reloads offline.
- [ ] The UI uses the official logo, correct contrast, and spectacular skippable motion.
- [ ] The actual iPad rehearsal is completed before the deployment/content freeze.
