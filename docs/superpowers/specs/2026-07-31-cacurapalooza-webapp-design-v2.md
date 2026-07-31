# Cacurapalooza Webapp — Design Specification v2

**Date:** 2026-07-31
**Status:** Design decisions approved; written specification awaiting user review
**Supersedes:** `docs/superpowers/specs/2026-07-30-cacurapalooza-webapp-design.md`
**Primary device:** One roaming iPad, minimum iPad 8th generation (A12) running iPadOS 17/Safari 17 or later
**Event:** Cacurapalooza, a joint birthday party for Franco and Lustri

## 1. Purpose

Cacurapalooza is a party-entertainment webapp operated on one roaming iPad. A facilitator approaches guests and invites them into short, theatrical interactions that encourage social contact, create memories, test guests' knowledge of Franco and Lustri, and occasionally distribute simple physical prizes.

The app is a static, installable PWA hosted on GitHub Pages. It must remain fully usable without internet after its first successful load, persist all interaction data on the event iPad, and export complete backups and results. There is no application server or cloud database. Physical loss, browser-data clearing, or unrecoverable damage to the iPad can lose records created after the latest external backup; the operator accepts this risk and mitigates it through periodic exports to Files or iCloud Drive.

Most ordinary activities should last 30–90 seconds. Quiz streaks may continue longer at the participant's choice, while rare Superprize activities may last 3–5 minutes.

## 2. Product Principles

1. **Spectacle is the baseline.** Every important transition—spin, reveal, answer, prize, refusal, and reset—uses the same high standard of Temu-inspired theatrical animation.
2. **Every outcome feels valuable.** Wrong answers, minority answers, refusals, and ordinary rewards receive positive or humorous framing rather than defeat language.
3. **The party is the game board.** Most missions move guests away from the screen and toward other people.
4. **Consent is part of the mechanic.** Alcohol, media, touch, embarrassment, and third-party participation always have safe alternatives or opt-outs.
5. **Local data is durable, not magical.** Every semantic action is committed to IndexedDB before visual celebration. External recovery extends only through the most recent exported backup.
6. **Identity is lightweight.** A nickname is optional and has no authentication. Reusing the same normalized nickname accumulates its score.
7. **The best possible interpretation wins.** Tied leaders count as successful answers, first votes receive 100%, and surprise questions never cancel the wheel reward.
8. **Fast recovery.** Reloads, animation interruption, and loss of connectivity must not break the active flow.

## 3. Scope

### 3.1 Included

- Optional nickname or anonymous play.
- Cumulative quiz score by normalized nickname.
- Temu-inspired spin-and-reveal cascade using Cacurapalooza's visual identity.
- Three wheel categories: Quiz Cacura, Missão Cacura, and Prêmio Instantâneo.
- Runtime category controls that allow any non-empty subset, including a single-category mode.
- Quiz subjects Franco, Lustri, and Ambos.
- Objective multiple-choice streaks for Franco or Lustri.
- “Quem é mais provável?” majority streaks for Ambos, with live percentages after each vote.
- Random single-question Teste Surpresa using the Ambos rules.
- Two visible category cards plus one always-available hidden Desafio Legado card.
- Superprize modifier that may make an activity rarer, longer, collective, or more celebratory.
- Desafio Legado chain seeded with a system-authored first challenge.
- Operator validation for media missions, custom Legacy challenges, and physical completion.
- Local append-only interaction journal, materialized projections, JSON backup, and CSV results.
- PIN-protected facilitator console and post-party results.
- Static, structured content packaged with the app.
- GitHub Pages deployment through GitHub Actions.
- Offline-capable installable PWA for iPad.

### 3.2 Explicit non-goals

- Tribunal or Júri as an independent category or Superprize modifier.
- Guest accounts, verified identity, phone collection, or profiles.
- Public participant leaderboard.
- Real-time multiplayer on guests' phones.
- Server API, cloud database, background cloud synchronization, or remote recovery.
- WhatsApp API integration or automatic delivery verification.
- Camera capture or storage of photos and videos.
- Physical-prize inventory management.
- In-app content-management system.
- Automatic moderation of guest-written challenges.
- Monetary prizes, purchases, betting, or genuine scarcity claims.
- Keeping bundled questions, alternatives, correct answers, or other authored content secret. The deployed app is publicly accessible by URL.

## 4. Brand and Visual Direction

### 4.1 Brand source

The supplied Cacurapalooza logo is the authoritative event identity:

- `assets/cacurapalooza-logo.png`

The initial event mood reference is preserved at:

- `assets/cacurapalooza-mood-reference.png`

The phrase “Tudo que o Sol Toca” must not appear in the product.

### 4.2 Visual blend

The target is approximately:

- **70% Temu behavior:** giant calls to action, reward cascades, guaranteed upgrades, VIP badges, animated counters, boxes, particles, confetti, exaggerated percentages, urgency, and celebratory language.
- **30% Cacurapalooza surface:** torn paper, collage layers, rounded white display lettering with heavy black outline, hot pink, lilac, acid lime, cyan, lightning bolts, stars, waves, clouds, raised dots, and print texture.

Temu orange is an action and reward accent. It does not replace the event palette.

### 4.3 Spectacle system

All major animations share a high theatrical baseline. Visual hierarchy comes from choreography and motif, not from making ordinary flows feel cheap.

- **Spin:** momentum, light chase, segment pulses, anticipation holds, and emphatic landing.
- **Guaranteed upgrade:** price-tag/reward language, box opening, counter escalation, and card multiplication.
- **Card reveal:** torn-paper peel, depth, particles, and impact typography.
- **Correct/majority answer:** percentage bars, coins, confetti, title, and point increment.
- **Wrong/minority answer:** energetic positive reframing with no visual downgrade.
- **Prize:** oversized reward icon, celebratory burst, and operator cue.
- **Teste Surpresa:** abrupt freeze, invasive alert motifs, countdown, question reveal, and cinematic return to the exact interrupted state.

No reveal animation may exceed 8 seconds. Every non-essential animation exposes Skip after 1 second. `prefers-reduced-motion` replaces flashes, spins, parallax, and large translations with short fades/scales while preserving all information and timing semantics.

### 4.4 Contrast and legibility

- White text on white or near-white backgrounds is prohibited.
- Body text on paper or light surfaces uses black or another verified dark ink.
- White text is allowed only on sufficiently dark orange, blue, pink, or black surfaces.
- Normal text meets WCAG AA contrast of at least 4.5:1; large text and graphical controls meet at least 3:1.
- Print textures remain decorative and do not sit behind small text, answer options, percentages, or instructions.
- Participant targets are at least 48 × 48 CSS pixels with at least 8 CSS pixels between adjacent targets.
- Participant body text is at least 20 CSS pixels; operator-only dense data may use 16 CSS pixels.
- Keyboard focus is visible with at least 3:1 contrast against adjacent colors.
- Essential meaning cannot depend on sound, hover, animation, or color alone.

## 5. Roles

### 5.1 Participant

- May enter a short nickname or play anonymously.
- Spins the wheel, chooses cards, answers questions, and completes or refuses activities.
- Accumulates quiz points when using a nickname.
- Uses their own phone for required photos, videos, and WhatsApp messages.
- May author the next Legacy challenge after completing the current one.

### 5.2 Roaming operator

- Introduces the experience and performs short presenter lines for special outcomes.
- Confirms mission completion and WhatsApp delivery when required.
- Approves or rejects custom Legacy challenges.
- Can recover, skip, or end a blocked round through the protected console.
- Can enable or disable wheel categories for subsequent rounds, provided at least one remains enabled.
- Reviews storage health and performs periodic external backups.
- Distributes physical prizes without recording inventory.

### 5.3 Cacuras

- Access the protected score, quiz, vote, activity, and session results.
- Export and verify JSON backups and CSV reports.
- May use the operator console if given the PIN.

## 6. Core Experience

```mermaid
flowchart LR
    A["Optional nickname"] --> B["Spin wheel"]
    B --> S1{"Surprise scheduled here?"}
    S1 -->|"Yes"| TS1["One Ambos surprise question"]
    S1 -->|"No"| C["Category reveal"]
    TS1 --> C
    C --> D["Guaranteed upgrade"]
    D --> Q{"Quiz?"}
    Q -->|"Yes"| SUB["Choose Franco, Lustri, or Ambos"]
    Q -->|"No"| E["Choose one of three cards"]
    SUB --> E
    E --> S2{"Surprise scheduled here?"}
    S2 -->|"Yes"| TS2["One Ambos surprise question"]
    S2 -->|"No"| F["Reveal selected activity"]
    TS2 --> F
    F --> G["Activity or quiz streak"]
    G --> H["Validation when required"]
    H --> I["Celebration"]
    I --> J["Next participant"]
```

### 6.1 Main state machine

1. **Idle/invitation**
   - Shows the Cacurapalooza logo and one large start action.
2. **Identification**
   - Offers a nickname and an equally prominent “Jogar anonimamente” action.
   - An existing normalized nickname continues its cumulative score.
3. **Round start and surprise scheduling**
   - Pins the current category configuration.
   - If Quiz is enabled and this is the first participation or the immediately preceding settled participation had no surprise, makes one durable 25% trigger draw. “Settled” means completed or abandoned.
   - A triggered surprise receives exactly one durable checkpoint: before category reveal or before selected-card reveal.
   - The question ID is selected and committed before its animation.
4. **Spin and category reveal**
   - The wheel lands on one of the categories enabled when the round began.
5. **Guaranteed upgrade**
   - Premium always exposes two distinct visible category cards instead of one.
   - A separate deterministic draw has an 8% default chance of Superprize; content may configure 0–20%.
   - Tier and modifier are committed before cards appear.
6. **Subject and cards**
   - Quiz first asks Franco, Lustri, or Ambos, then binds two eligible starting questions.
   - Mission and Prize bind two eligible items directly.
   - The third hidden card is always the active Desafio Legado.
7. **Activity**
   - Mission, Prize, and Legacy use their category-specific flow.
   - Selecting a Quiz card starts a question streak. Subsequent questions are selected and committed one at a time; cards are not redisplayed between correct answers.
   - Mission/Prize/Legacy may be refused according to their refusal rules. During a Quiz streak, “Desistir” ends the participation and does not return to card choice.
8. **Validation**
   - Appears only when operator confirmation is required.
9. **Celebration**
   - Shows a title, spectacle, current earned points, and any announced physical prize.
10. **Reset**
    - Clears transient participant data but preserves the nickname's cumulative score and all durable records.

### 6.2 Timing

- Invitation and nickname: 5–15 seconds.
- Spin, optional surprise, reveal, upgrade, and cards: normally 10–30 seconds.
- Normal mission/prize activity: 20–70 seconds.
- Each quiz question should be answerable in 10–30 seconds.
- Superprize activity: 3–5 minutes.
- Teste Surpresa entrance: approximately 3–4 seconds before the question becomes interactive.

The ordinary spin-to-cards cascade without a surprise must finish within 20 seconds. A surprise intentionally pauses that metric and resumes the original cascade afterward.

### 6.3 Durable transition rule

Every semantic action follows one boundary:

1. The UI submits a command to `DomainCoordinator`.
2. Pure domain components decide one event or an atomic event batch.
3. The coordinator opens one IndexedDB transaction spanning the event journal and affected projections.
4. The transaction commits every record or none.
5. Only then may the UI begin the corresponding animation or enter the next semantic state.

Reload discards incomplete animation frames and replays the next semantic state from committed records. Random category, rarity, modifier, card, next-question, surprise trigger, surprise checkpoint, and surprise-question decisions are never redrawn after reload.

### 6.4 Normative transitions

| Current state | Command | Durable result | Next/recovery state |
|---|---|---|---|
| Idle | Start participation | Atomic `round_started` plus exactly one `surprise_quiz_decided`; the latter records eligibility/draw and, when triggered, checkpoint/reserved question | Identification |
| Identification | Choose nickname/anonymous | `participant_identified` | Spin |
| Spin | Complete spin | Atomic `wheel_spun`, `category_revealed`, `upgrade_applied`, plus `surprise_quiz_presented` when the committed checkpoint is before category reveal | Surprise, subject, or cards |
| Surprise checkpoint | Answer | Atomic `both_vote_cast`, optional `quiz_point_awarded`, and `surprise_quiz_resolved` | Exact interrupted state |
| Quiz subject | Choose Franco/Lustri/Ambos | Atomic `quiz_subject_selected`, `cards_presented` | Card selection |
| Mission/Prize category | Generate offer | `cards_presented` | Card selection |
| Card selection | Select Quiz card | Atomic `card_selected`, ordinal-1 `quiz_question_presented`, plus `surprise_quiz_presented` when the committed checkpoint is before card reveal | Surprise or Quiz streak |
| Card selection | Select Mission card | Atomic `card_selected` plus optional `surprise_quiz_presented` | Surprise or mission reveal |
| Card selection | Select Prize card | Atomic `card_selected`, `instant_prize_revealed`, plus optional `surprise_quiz_presented`; no prize/modifier resolution yet | Surprise or prize accept/refuse |
| Card selection | Select Legacy card | Atomic `card_selected`, `legacy_revealed`, plus optional `surprise_quiz_presented` | Surprise or Legacy activity |
| Mission/Prize activity | Refuse | `activity_refused`; disable that card | Remaining cards or neutral completion |
| Prize accept/refuse | Accept prize/equivalent | Atomic `instant_prize_announced` plus optional `superprize_resolved(completed/substituted)` | Prize celebration |
| Legacy activity | Refuse | `legacy_refused`; keep active Legacy | Remaining category cards or neutral completion |
| Quiz streak | Answer correctly/with majority | Atomic answer/vote, `quiz_point_awarded` for named play, and either next `quiz_question_presented` or terminal `quiz_streak_ended` plus optional `superprize_resolved(completed)` | Celebration beat or next question |
| Quiz streak | Answer incorrectly/minority | Atomic answer/vote, `quiz_streak_ended`, plus optional `superprize_resolved(completed)` | Positive ending celebration |
| Quiz streak | Desist | Atomic `quiz_streak_ended(reason=participant_declined)` plus optional `superprize_resolved(refused)` | Positive ending celebration |
| Mission | Submit completion | `mission_submitted` | Validation or celebration |
| Validation | Confirm/reject | Category-specific result or refusal | Celebration or remaining cards |
| Legacy | Confirm completion | Atomic `legacy_completed`, revision-1 `legacy_suggestions_presented`, plus optional `superprize_resolved(completed)` | Legacy successor pending |
| Legacy successor pending | Request another set | `legacy_suggestions_presented` with next revision and three committed IDs | Legacy successor pending |
| Legacy successor pending | Submit custom successor | `legacy_successor_proposed` | Operator review |
| Operator review | Reject custom successor | `legacy_successor_rejected` | Legacy successor pending with last committed suggestions |
| Legacy successor pending | Approve successor | Atomic archive-old/activate-new batch | Celebration |
| Any recoverable active state | Operator end | `round_abandoned` with reason; pending Legacy succession must first receive safe successor | Idle |
| Celebration | Finish | `round_completed`; transient nickname cleared | Idle |

Category-availability changes never mutate an active round. A saved revision first applies to the next `round_started` event.

## 7. Wheel Categories

### 7.1 Quiz Cacura

After Quiz is revealed, the participant chooses Franco, Lustri, or Ambos. The engine then presents two non-spoiling card choices from the selected subject. Choosing a card starts a streak.

#### 7.1.1 Franco or Lustri

- Questions are objective multiple choice with one authored correct answer.
- A correct answer reveals the explanation, awards 1 point to a named participant, celebrates, and commits the next eligible question.
- An incorrect answer reveals the correct answer and explanation, keeps all points already earned, uses positive ending copy, and ends the participation.
- Desistir is always visible during the streak and ends it without penalty.
- No wrong answer launches a Mission or another category.
- There is no zero-score or defeat screen.

#### 7.1.2 Ambos

- Questions ask “quem é mais provável?” or an equivalent comparative prompt.
- Answer options are authored per question, normally Franco, Lustri, or Ambos.
- Casting a vote writes the participant nickname when supplied, the question, selected option, and the resulting aggregate.
- Percentages are calculated after including the current vote and are shown immediately.
- Percentages use integer counts and largest-remainder rounding so displayed whole percentages always total exactly 100%.
- Every option tied for the highest resulting count is a leader.
- Choosing a leader counts as success, awards 1 point to a named participant, celebrates, and continues.
- Choosing an option below the leader count displays the percentages and the exact primary copy: **“Como você é criativa, meu amor. Escolheu diferente da maioria”**. It keeps earned points and ends the streak.
- If the question had no previous votes, the selected option becomes 100%, counts as success, and increments the participation's `firstVoteSuccessCount`.
- After the fifth success on a question that previously had no votes, no additional unvoted Ambos question may be offered during that participation. An active Ambos streak ends with celebration. A Teste Surpresa still resumes its interrupted non-quiz flow.
- Selection prefers eligible questions with prior votes, then uses unvoted questions when repetition rules require them.
- Desistir ends the streak without removing prior votes or points.

### 7.2 Missão Cacura

Mission subtypes share the same outer flow:

- Social interaction.
- Toast or alcohol-free equivalent.
- Photo.
- Video.
- Performance or imitation.
- Find or involve specific people.

Each mission declares prompt, approximate duration, validation mode, media requirement, WhatsApp recipient, consent requirement, and alcohol-free alternative when applicable.

The app never captures media. The participant records and sends it on their own phone. The operator confirms delivery before success when delivery is required.

### 7.3 Prêmio Instantâneo

The two visible cards contain positive reward announcements such as a shot, alcohol-free equivalent, sticker, or small event keepsake.

The app records what it announced but does not track inventory or confirm delivery. The operator may substitute an equivalent reward in person.

### 7.4 Runtime category availability

The protected operator console exposes one control for each of the three categories.

- At least one must remain enabled. UI and domain independently reject an empty set.
- Saving creates a monotonic `configurationRevision` and `category_availability_changed` event.
- Changes apply only to rounds started afterward.
- Disabled categories retain historical data but have zero selection probability and cannot be invoked indirectly.
- Teste Surpresa is part of Quiz and is ineligible whenever Quiz is disabled.
- With one enabled category, the wheel still spins theatrically, repeats only that category visually, and lands on it deterministically.
- Desafio Legado is transversal and not controlled by category toggles.
- Superprize is a modifier, not a category.
- Every enabled category must pass live-content validation.

Revision 1 enables all three valid categories unless the operator saves a narrower set during setup.

## 8. Teste Surpresa

### 8.1 Scheduling

- At most one surprise may occur in a participation.
- The first participation is eligible when Quiz is enabled. Later participation is eligible only when Quiz is enabled and the immediately preceding settled participation—completed or abandoned—did not contain a surprise.
- The trigger probability is exactly 25% using an integer draw in `[0, 100)`; draws `0..24` trigger.
- A triggered surprise chooses one checkpoint with equal integer weight: before category reveal or before the selected card is revealed.
- Exactly one `surprise_quiz_decided` is committed atomically with `round_started`, even when ineligible or not triggered. It records the eligibility reason and draw; a triggered result also records checkpoint and question ID.
- A triggered question ID is reserved for the whole round and excluded from underlying Quiz cards and later questions in that round.
- Trigger, checkpoint, reservation, and question ID are committed before any surprise animation.
- A reload returns to the scheduled checkpoint and never rerolls or duplicates the vote.

### 8.2 Question and resolution

- A surprise contains exactly one Ambos question.
- It uses the same after-vote percentages, tied-leader success, first-vote behavior, copy, and point rules as an ordinary Ambos streak.
- Success or minority choice never replaces, degrades, or cancels the wheel category, selected card, Superprize, Legacy, or physical reward.
- After feedback, the exact interrupted state resumes.
- Because both surprise checkpoints precede any ordinary Quiz answer, a surprise can only raise `firstVoteSuccessCount` from 0 to 1. That increment still counts toward the cap: if the underlying round becomes an Ambos streak, only four further first-vote successes are allowed before the streak ends. The original non-quiz activity always proceeds.

### 8.3 Animation choreography

1. Freeze the current wheel/card frame after the prior semantic state is durable.
2. Invade the screen with high-contrast Cacurapalooza alert motifs: rays, stamps, torn paper, stars, and diagonal bands.
3. Announce **“TESTE SURPRESA CACURA”** in impact typography.
4. Run a short `3 · 2 · 1` sequence.
5. Reveal the question as a theatrical limited-time offer without claiming genuine scarcity.
6. Animate all percentage bars together after the vote.
7. Celebrate a successful choice or present the minority copy as a large animated sticker.
8. Restore the interrupted composition and continue.

The surprise is not more polished or energetic than other flows. Its identity comes from interruption choreography. Reduced-motion mode replaces the freeze/invasion/countdown with a short static alert and immediate question.

## 9. Score and Nicknames

### 9.1 Identity key

- Nickname entry is optional and unverified.
- The display value is transformed in this exact order: Unicode NFC normalization, trim leading/trailing Unicode White_Space, then replace each internal Unicode White_Space run with one ASCII space.
- The cumulative `nicknameKey` is that display value passed through `toLocaleLowerCase('pt-BR')` and NFC-normalized again. Accents and punctuation are preserved; no transliteration is performed. This algorithm is pinned by the event schema and fixture-tested across replay/import.
- Display casing from the most recent entry may be retained without changing `nicknameKey`.
- Reusing the same normalized nickname continues its score.
- The app explains that nicknames are informal and other guests could type the same value.
- Anonymous participation receives no individual score but remains in aggregate statistics.

### 9.2 Award rules

Exactly 1 point is awarded for:

- A correct Franco question.
- A correct Lustri question.
- An Ambos choice that is tied for the highest count after the current vote.
- A successful Teste Surpresa answer under the same Ambos rule.

Missions, prizes, Legacy, participation, refusal, and Superprize do not award quiz points unless a future content/schema version explicitly changes this rule.

Every point event references the quiz answer/vote that earned it and is committed in the same local transaction. Duplicate command replay cannot award the point twice. Wrong answers, minority answers, refusal, abandonment, and reload never remove earned points.

### 9.3 Protected results

The operator/results console shows:

- Ranking by cumulative score, then first-achieved order for ties.
- Total points and successful answers per nickname.
- Franco/Lustri accuracy per nickname.
- Ambos votes and majority outcomes per nickname.
- Anonymous aggregate participation separately.

The ranking is not shown in the participant flow unless the operator deliberately opens the protected results screen.

## 10. Superprize Modifier

Superprize is the rare tier selected during the guaranteed-upgrade step.

- Default probability is 8%; content may configure 0–20%.
- Rarity and `modifierId` are committed before cards appear.
- Exactly one modifier may apply; modifiers never chain.
- A modifier declares eligible base categories, every category dependency, duration, validation mode, reward metadata, and refusal-safe fallback.
- A modifier is eligible only when every declared/derived category dependency is enabled.
- There is no Tribunal/Júri Popular modifier.
- A modifier may combine safe activities, involve consenting guests, add a physical prize, or extend duration.
- It never alters authored Legacy text or removes consent protections.
- Refusing one card retains the modifier for the next accepted card. Refusing every card or abandoning the round resolves it with status `refused` and awards no modifier benefit.
- Quiz resolves the modifier only when the streak terminates: `completed` after an answered terminal outcome/cap, `refused` after desist. Legacy resolves it on confirmed completion. Prize resolves it only after the revealed prize/equivalent is accepted, never on reveal. Mission resolves it with the mission result.
- Every terminal round either contains or follows exactly one `superprize_resolved` when a modifier exists; no completed/abandoned projection may retain a pending modifier.
- Reload uses the committed modifier and never redraws it.

## 11. Desafio Legado

### 11.1 Invariant

Whenever rounds are available, exactly one active Legacy challenge is selectable. The only exception is `LEGACY_SUCCESSOR_PENDING`, during which new rounds are blocked until a successor is activated.

Initial setup activates the system-authored `legacySeed`.

### 11.2 Card and refusal

- Legacy is always the third hidden card.
- Challenge text stays hidden until selected; non-spoiling safety metadata may be visible.
- Choosing another card leaves Legacy unchanged.
- After reveal, the participant may accept or refuse.
- Refusal keeps the challenge active, logs the action without penalty, and returns to remaining category cards.

### 11.3 Completion and succession

1. Operator confirms completion.
2. `legacy_completed` enters `LEGACY_SUCCESSOR_PENDING` and prevents replay.
3. The same transaction commits revision 1 of three distinct safe suggestion IDs before they are displayed; reload restores that exact set.
4. New rounds remain blocked. The participant chooses among the committed suggestions, requests another set, or writes a custom challenge. Each refresh commits the next monotonic set revision and three IDs before display.
5. System suggestions may activate immediately.
6. Custom text requires operator approval.
7. Rejection returns to suggestions/editing.
8. Approval atomically archives the old challenge and activates the new snapshot.
9. If the participant leaves, the operator must activate a safe system suggestion.

The operator may replace an inappropriate/impossible active challenge from Idle, only when no presented offer references it, with a durable reason.

## 12. Safety Rules

- Alcohol prompts and prizes always expose an equal-status non-alcoholic alternative.
- No challenge requires unwanted touch, harassment, property damage, illegal behavior, dangerous ingestion, driving, nudity, or private disclosure.
- Recording or involving another person requires that person's consent.
- Participants may refuse activities without public penalty.
- Custom Legacy challenges require operator approval.
- Urgency is visibly theatrical and has no financial consequence.
- The operator console contains a one-tap emergency end-round action.

## 13. Content Model

### 13.1 Required collections

- `objectiveQuizQuestions`
- `bothQuizQuestions`
- `missions`
- `instantPrizes`
- `legacySuggestions`
- `legacySeed`
- `celebrationCopy`
- `categoryWeights`
- `superprizeRules`
- `whatsAppRecipients`
- `appSettings`, including surprise probability and first-vote cap

### 13.2 Validation

Before live mode:

- Every item has a stable unique ID.
- Objective questions have subject Franco/Lustri, non-empty answer set, one correct answer, explanation, and positive wrong-answer ending copy.
- Ambos questions have at least two valid options and no authored correct answer.
- There are enough distinct objective and Ambos questions to satisfy two starting cards and the recent-content window.
- Every alcohol mission/prize/modifier has an equal-tier non-alcoholic alternative.
- Every media mission declares recipient, operator validation, and consent copy.
- Every modifier declares all derived category dependencies and a refusal-safe fallback.
- Legacy seed/suggestions pass the mission safety schema.
- Mission and Prize each have at least two eligible items.
- Superprize probability is an integer percentage from 0 through 20.
- Surprise probability is exactly 25 for this event version.
- First-vote cap is exactly 5 for this event version.
- Category weights are positive safe integers no greater than 1,000,000.
- All references resolve.
- Every possible enabled-category subset retains valid base content and at least one eligible solo-safe modifier per enabled category when Superprize probability is positive.
- No Tribunal/Júri collection, category ID, modifier, or dependency exists.

Invalid content blocks live mode and lists exact errors.

### 13.3 Repetition and pool exhaustion

- Default exclusion window is the last five shown IDs per category and Quiz subject/type.
- An offer never repeats the same ID twice.
- Objective Franco/Lustri chains never immediately repeat a question. After the recent window exhausts the valid pool, they cycle deterministically by relaxing exclusions oldest-first and therefore continue until wrong or desist.
- Ambos selection prefers eligible questions with existing votes, while recent exclusions prevent one question from dominating.
- If too few unseen items remain, exclusions relax oldest-first.
- No unvoted Ambos question may be selected after the participation reaches five first-vote successes.
- The answer that increments `firstVoteSuccessCount` to exactly 5 awards its point and immediately ends an ordinary Ambos streak with celebration, regardless of whether voted questions remain. A valid Franco/Lustri pool never ends through exhaustion.
- Category repetition is limited to twice consecutively when another enabled category has positive weight.
- All selected IDs and eligibility digests are committed before display.

### 13.4 Versioning and public content

- Content has a semantic version and SHA-256 digest.
- A party session pins the app build ID, event schema, content version, digest, and complete content snapshot.
- Every released build is retained as a self-contained immutable GitHub Pages subtree at `/builds/{appBuildId}/`, with its own manifest, content snapshot, and path-scoped worker.
- A tiny current launcher reads the active session's pinned `appBuildId` and build-isolated database name from the permanently frozen `cacurapalooza-launcher-v1` registry and enters that immutable subtree before permitting writes.
- An open session continues through its immutable path even if GitHub Pages publishes a newer launcher/current build. A waiting root worker does not need to preserve the old shell.
- Current clients declare deterministic, fixture-tested migrations for supported event/export schemas. If no migration exists, import/launch transfers to the retained immutable build instead of rewriting source events.
- Content changes require closing the session and starting a new one.
- Questions, options, correct answers, and assets are bundled into a publicly accessible static build. They are not secrets.
- JSON backups embed the exact content snapshot needed for replay.

## 14. Local Data Architecture

### 14.1 Storage

The PWA uses:

- **Frozen launcher registry:** IndexedDB database `cacurapalooza-launcher-v1`, permanently kept at schema version 1, containing only active-session/build pointers and versioned import-handoff blobs. No full journal or projection lives there, and released builds never upgrade it.
- **Build-isolated runtime database:** each immutable build uses `cacurapalooza-runtime-{appBuildId}` with the schema it was compiled against. A newer build never opens that name with a higher IndexedDB version or mutates it during inspection.
- **Runtime event journal:** ordered, append-only semantic records inside the build-isolated database.
- **Materialized projections:** active round, category configuration, Legacy, scores, question history, Ambos aggregates, and results inside that same database.
- **Operational backup receipts:** append-only generation/verification receipts stored separately from the immutable semantic journal so a closed session can still be backed up and verified.
- **Content snapshots:** immutable content pinned per party session in its runtime database.
- **Cache/service worker:** static shell and assets under the GitHub Pages repository subpath.
- **Storage API:** request persistent storage and report the result.

There is no sync outbox, private vote ledger, server credential, recovery secret, remote writer token, or cloud state.

Setup must detect private browsing where possible, run a write/reload diagnostic, request persistence, and show the operator an explicit readiness result. If persistence is denied, live mode requires a risk acknowledgment and a freshly generated external backup of any existing session.

The registry record includes `partySessionId`, `appBuildId`, runtime database name, lifecycle status, and handoff state. Changing the active pointer is an explicit compare-and-swap operation after target verification. Migration copies source records into a new build-isolated staging database, validates replay/checksums, and then switches the registry pointer; it never upgrades or rewrites the source database.

Only one browser context may write a party session. An IndexedDB writer lease uses a 5-second heartbeat and 15-second expiry. A second tab/window is read-only. Taking over an expired lease requires operator confirmation and full journal replay.

### 14.2 Event envelope

Every record contains:

- `eventId`
- `eventVersion`
- `eventType`
- `partySessionId`
- Monotonic `sessionSequence`
- `occurredAt`
- `appBuildId`
- `eventSchemaVersion`
- `contentVersion`
- `contentDigest`
- `commandId`
- `transactionId`, `transactionIndex`, and `transactionSize`
- Optional `roundId`
- Optional normalized nickname key and display nickname when relevant
- Event-specific payload

Sequence allocation, event batches, and projections commit in one IndexedDB transaction. Duplicate `commandId` is an idempotent no-op. Replay rejects gaps, incomplete transactions, checksum mismatches, and unsupported schemas.

Normative payloads are:

| Event | Required payload |
|---|---|
| `party_session_started` | Session name; revision-1 enabled categories; app/schema/content pins; complete seed-Legacy snapshot |
| `category_availability_changed` | Previous and next revisions; previous and next non-empty canonical enabled sets |
| `party_session_closed` | Reason; final pre-close maximum sequence/counts; content digest |
| `round_started` | `roundId`; pinned configuration revision and enabled set; optional prior settled round ID and surprise flag (`null` on the first participation) |
| `participant_identified` | `roundId`; `named` or `anonymous`; normalized/display nickname only for named play |
| `surprise_quiz_decided` | `roundId`; eligibility boolean/reason (`first_or_previous_without_surprise`, `quiz_disabled`, or `previous_had_surprise`); optional trigger draw; triggered boolean; when triggered, checkpoint draw/checkpoint, reserved question ID, and eligibility digest |
| `wheel_spun` | `roundId`; integer category draw and total enabled weight |
| `category_revealed` | `roundId`; selected category ID |
| `upgrade_applied` | `roundId`; tier; rarity draw; optional modifier ID and modifier-eligibility digest |
| `cards_presented` | `roundId`; category; optional Quiz subject; exactly two distinct content IDs; Legacy ID; eligibility digest; reserved surprise ID excluded |
| `card_selected` | `roundId`; `category` or `legacy`; selected content ID |
| `surprise_quiz_presented` | `roundId`; committed checkpoint and reserved question ID |
| `surprise_quiz_resolved` | `roundId`; earning `both_vote_cast` event ID; `leader` or `minority`; exact resume state |
| `quiz_subject_selected` | `roundId`; `franco`, `lustri`, or `both` |
| `quiz_question_presented` | `roundId`; question ID; 1-based streak ordinal; `initial_card` or `continuation`; eligibility digest |
| `objective_quiz_answered` | `roundId`; question ID; selected/correct answer IDs; correctness; streak ordinal |
| `both_vote_cast` | `roundId`; question/selected option IDs; canonical post-vote integer counts; total; leader option IDs; selected-is-leader; prior total; first-vote flag; optional nickname from envelope |
| `quiz_point_awarded` | `roundId`; earning answer/vote event ID; normalized nickname key; `points=1` |
| `quiz_streak_ended` | `roundId`; subject; reason `wrong`, `minority`, `participant_declined`, or `first_vote_cap`; final streak counts |
| `activity_refused` | `roundId`; card kind; content ID; reason code |
| `mission_submitted` | `roundId`; mission ID; declared validation/media/recipient fields |
| `mission_resolved` | `roundId`; mission ID; completed/refused/rejected/substituted; operator-confirmed flag |
| `instant_prize_revealed` | `roundId`; prize ID; available equal-tier alternative ID when applicable |
| `instant_prize_announced` | `roundId`; prize ID; optional equivalent/substitution metadata |
| `superprize_resolved` | `roundId`; modifier ID; completed/refused/substituted status |
| `legacy_revealed` | `roundId`; challenge ID |
| `legacy_refused` | `roundId`; challenge ID |
| `legacy_completed` | `roundId`; challenge ID; operator-confirmed flag |
| `legacy_suggestions_presented` | `roundId`; monotonic set revision; exactly three distinct suggestion IDs; eligibility digest |
| `legacy_successor_proposed` | `roundId`; proposal ID; source; suggestion ID or complete custom-text snapshot |
| `legacy_successor_rejected` | `roundId`; proposal ID; reason code |
| `legacy_successor_approved` | `roundId`; old challenge ID; complete new challenge snapshot |
| `legacy_replaced_by_operator` | Old challenge ID; complete replacement snapshot; reason code |
| `round_completed` | `roundId`; accepted activity/status; whether surprise occurred; participation point total |
| `round_abandoned` | `roundId`; reason code; whether surprise occurred; participation point total |

Required atomic batches are:

- Starting a participation commits `round_started` and exactly one `surprise_quiz_decided` together. Ineligible decisions have no random draw; eligible non-triggered decisions store the trigger draw; triggered decisions additionally store checkpoint/question reservation.
- Completing the spin commits `wheel_spun`, `category_revealed`, and `upgrade_applied` together, plus `surprise_quiz_presented` when the committed first checkpoint applies.
- Choosing a Quiz subject commits `quiz_subject_selected` and `cards_presented` together. Mission/Prize offer generation commits one `cards_presented`.
- Selecting a Quiz/Mission card commits `card_selected`, the ordinal-1 `quiz_question_presented` when applicable, and `surprise_quiz_presented` when the committed second checkpoint applies. Selecting Prize commits `instant_prize_revealed` but neither announcement nor modifier resolution; accepting the revealed prize/equivalent later commits `instant_prize_announced` and optional `superprize_resolved`. Selecting Legacy additionally commits `legacy_revealed`. All selected/revealed IDs commit before their animations.
- Resolving a surprise commits `both_vote_cast`, exactly one `quiz_point_awarded` only for a named successful choice, and `surprise_quiz_resolved` together.
- A successful objective/Ambos streak answer commits its answer/vote, exactly one point only for named play, and either the next `quiz_question_presented` or terminal `quiz_streak_ended`. A wrong/minority answer commits its answer/vote and terminal event together. Any terminal answered Quiz streak also commits `superprize_resolved(completed)` when modified; desist commits `superprize_resolved(refused)`.
- Resolving an accepted activity commits its category result and optional `superprize_resolved` together.
- Legacy completion commits `legacy_completed` with the first `legacy_suggestions_presented` and optional `superprize_resolved(completed)`. Every refresh commits the next suggestion-set revision and IDs before display. Successor activation commits its projection-changing event batch atomically.
- Any last-card refusal commits the refusal and `round_abandoned(reason=all_cards_refused)` together.
- `round_completed`/`round_abandoned` is the sole durable source for whether the next participation is surprise-eligible.

No terminal round may retain a pending modifier. Before `round_completed`, an accepted Quiz, Mission, Prize, or Legacy has already committed `superprize_resolved`. `round_abandoned` caused by all-card refusal, operator emergency, or technical failure commits `superprize_resolved(refused)` in the same batch when a modifier remains pending. Refusing one card does not resolve it; the modifier follows the next accepted card.

Runtime validation recomputes every Ambos count/leader result from the preceding journal, rejects a point without one valid earning result, rejects more than one point for an answer, and rejects any underlying Quiz offer containing the round's reserved surprise question.

### 14.3 Projections

Replay derives rather than independently invents:

- Current/open/closed session state.
- Current category configuration and history.
- Active round and interrupted surprise checkpoint.
- Active/pending Legacy chain.
- Recent-content windows and question exposure.
- Ambos integer vote totals and displayed percentages.
- Score totals and per-nickname history.
- Activity/results summaries.
- Rounds since the exported-through sequence in the latest generation receipt. Verification receipts never reset this counter.

Projection corruption triggers a clean rebuild from the journal. Source events are never rewritten by projection repair.

Backup status is an operational view that joins the rebuilt journal with the separate receipt store; it is not a semantic event projection. A missing/corrupt receipt store makes backup status conservative (“no recent generated backup”) without changing gameplay records.

## 15. Backup, Export, and Session Lifecycle

### 15.1 Backup reminder

- The operator console always shows rounds since the last external backup generation.
- After 10 completed/abandoned participations without a new JSON backup, a persistent operator-only warning appears.
- The warning remains until a new backup file is generated; it does not claim that the file reached Files/iCloud.
- Verifying any file, especially an older backup, does not reset or suppress the warning.
- The operator is instructed to confirm the file exists outside the browser.
- Backup generation must work offline.
- Losing/clearing the iPad before export can lose all newer records; this limitation is stated in setup and the console.

### 15.2 JSON backup

Contains:

- Export schema version and creation time.
- App build ID and event-schema version.
- Content version, digest, and full pinned snapshot.
- Complete ordered journal with transaction boundaries.
- Rebuilt materialized projections and their checksums.
- Current category configuration/history.
- Score identities, points, and answer history.
- Objective Quiz answers and Ambos votes, including nicknames when supplied.
- Active/historical Legacy state.
- Backup-generation metadata.

The JSON envelope is exactly `{ format, canonicalization:"RFC8785-JCS", checksumAlgorithm:"SHA-256", payload, checksum }`. `payload` contains every exported field listed above but no checksum of itself. `checksum` is uppercase hexadecimal SHA-256 of the UTF-8 bytes of RFC 8785 JSON Canonicalization Scheme serialization of `payload` only; the other envelope fields and `checksum` are excluded from that hash. Values reject duplicate object keys, non-finite numbers, unsafe integers, and unsupported Unicode before serialization. Projection/content sub-checksums use the same algorithm over their explicitly versioned payload objects. The file is UTF-8 JSON without BOM.

Backup generation snapshots the semantic journal through sequence N, builds/checksums the file in memory, then appends a generation receipt—not a journal event—with session ID, export ID, N, checksum, filename, and creation time before offering download/share. It works both before and after `party_session_closed`. If download/share fails, the console still says only “generated,” never “stored externally,” and allows immediate regeneration.

A verification screen imports a selected JSON file, validates the canonical envelope, schema/content/checksums/sequence/transactions, rebuilds projections independently, and reports exact mismatches. Only a passing verification appends a verification receipt with session/export/checksum/through-sequence/time. Verification does not alter the backup-reminder counter.

### 15.3 CSV results

Separate UTF-8 BOM, RFC 4180 files cover:

- Score ranking.
- Rounds/participation.
- Objective Quiz answers.
- Ambos votes and per-question percentages.
- Missions.
- Legacy history.
- Prizes and Superprizes.
- Category-configuration history.

CSV export neutralizes spreadsheet formula prefixes and preserves accents, commas, quotes, and line breaks.

### 15.4 Close, new session, restore, and purge

1. **Close/archive** only when no active round or pending Legacy successor exists. It appends `party_session_closed` as the final semantic event and prevents every later semantic journal/projection write. Operational backup generation/verification receipts remain allowed.
2. **Start new** creates a new session ID, sequence 1, fresh score space, pinned content, configuration revision 1, and seed Legacy.
3. **Restore from JSON** stages an imported backup under an isolated attempt ID, verifies it fully, routes to the pinned immutable build or a tested migration, and initially exposes a read-only recovered session. Original imported records remain byte-identical.
4. **Purge archived local session** requires a successfully re-imported/verified final JSON backup, typing the session name, and a second destructive confirmation.

Purging one selected archived session never deletes another session, the current PWA cache, or the chosen external file.

For purge proof, the selected file must have the same session/content identity, end at the local maximum sequence, include `party_session_closed` as its last complete semantic transaction, and rebuild to the same final projections/checksums as local data. Its passing verification receipt must match that exact file checksum and through-sequence. A stale, open-session, prefix-only, or merely generated backup cannot authorize purge.

Activation rules prevent forks and rollback:

- A closed imported session always remains read-only.
- On an empty installation, an imported open session may become writable only after operator confirmation; its next sequence is imported maximum + 1.
- If the same `partySessionId` already exists, compare canonical transactions through the lower maximum sequence.
- Any mismatch at a shared sequence is a hard conflict: do not merge, overwrite, or activate.
- If local data is an equal or strict superset, keep local data authoritative. An older/equal import is verification only and cannot roll the session back.
- If the import is a strict superset of a byte-identical local prefix, activation requires explicit confirmation and one atomic replacement of that selected local session after first preserving a local read-only pre-replacement snapshot.
- Staging or conflict never changes writer lease, active-session pointer, source journal, or other sessions.

## 16. Operator Console

The console is hidden from participant flow and protected by an event PIN. The PIN prevents casual access, not determined attack.

Capabilities:

- Run content, IndexedDB, persistent-storage, cache/offline, writer-lease, and export self-tests.
- Show the accepted no-cloud risk and latest backup-generation/verification status.
- Toggle Quiz, Mission, and Prize while preserving at least one enabled category.
- Preview exact category weight ranges and save a new revision for subsequent rounds.
- Recover/end an active round.
- Approve/reject custom Legacy and resolve abandoned succession.
- Replace active Legacy from a legal state with a logged reason.
- View score ranking, objective accuracy, named/anonymous Ambos votes, percentages, activities, rewards, Legacy, and participation history.
- Generate JSON/CSV and verify an imported JSON backup.
- Close/archive, restore, activate a verified recovery, start new, and safely purge a selected archive.

## 17. GitHub Pages and PWA Deployment

### 17.1 Static architecture

- The React/Vite build contains only static HTML, JavaScript, CSS, fonts, images, icons, manifest, service worker, and content.
- No secret, credential, write token, API key, or private data may be embedded at build time.
- The app issues no application-data network request. Network use is limited to loading/updating its own public static assets.
- Runtime data never leaves the browser except through an explicit user-initiated file export/share.
- The repository-root Pages payload is a small launcher plus `current-build.json`; every full app is served from an immutable `/builds/{appBuildId}/` subtree on the same origin.

### 17.2 Repository subpath

The canonical deployment is expected under a project path such as:

`https://fraanco.github.io/roleta-cacurapalooza/`

- Launcher assets, manifest, icon, worker, and navigation URLs are repository-mount-relative. Full-build assets are relative to their immutable build subtree.
- The launcher service-worker scope is exactly the repository subpath, not the whole `github.io` origin, and its fetch/navigation handlers explicitly decline `/builds/**`.
- Each immutable build worker is served from and scoped to only `/builds/{appBuildId}/`; the more-specific scope owns that build after installation.
- On launch, the launcher reads the active session's build ID from IndexedDB or `current-build.json`, verifies the corresponding immutable manifest, and navigates to that build. Missing/corrupt pinned builds block writes and show recovery instructions.
- Client navigation uses state/hash-safe routing and never requires GitHub Pages to rewrite an arbitrary path to `index.html`.
- Local development and test mounts reproduce the launcher, non-root repository base, multiple immutable build paths, and worker-scope precedence.

### 17.3 GitHub Actions release

The deployment workflow:

1. Checks out an exact commit.
2. Installs locked dependencies.
3. Runs lint, typecheck, unit/integration tests, production build, static-secret scan, bundle-size guard, and iPad WebKit E2E.
4. Derives one deterministic `appBuildId` from source commit, event schema, and validated content digest, then builds the app directly for `/builds/{appBuildId}/`.
5. Runs browser tests against the exact immutable output plus launcher, including first/new-session launch, pinned-session launch, import routing, nested worker scope, refresh, and offline reload.
6. Reads the orphan `pages-builds` release branch, refuses any existing prefix overwrite, verifies every retained manifest/checksum, and appends the new immutable directory. Released build directories are never modified or deleted during the supported event lifecycle.
7. Commits/pushes that append-only archive, constructs a Pages artifact containing the launcher, `current-build.json`, and every retained build, and rejects a total artifact larger than 800 MB to remain below the Pages site limit with safety margin.
8. Updates `current-build.json` only in the candidate artifact. If Pages deployment fails, the previously deployed current pointer remains live; rerun may reuse the already-identical archived prefix after checksum verification but may never replace it.
9. Uploads the verified candidate through the official GitHub Pages actions and records URL/build ID in the workflow summary.

Production content requires `contentStatus:"event"` and a deterministic readiness digest. Development placeholders or synthetic test fixtures block release.

An archived build may be retired only through a separately reviewed archival operation after every local session and external backup referencing it has been deliberately retired. The event release workflow itself has no delete path.

### 17.4 Public-access statement

- Anyone with or discovering the URL can load the static app and inspect bundled authored content.
- This exposure is accepted for the event.
- Runtime votes, scores, nicknames, history, and backups are not published by the app.
- Repository visibility and Pages-plan details do not change the rule that browser-delivered assets are non-secret.

## 18. Component Boundaries

### 18.1 `DomainCoordinator`

Owns the command transaction boundary: load projections, call pure decisions, validate, and atomically commit journal/projections. It does not render or select content itself.

### 18.2 `ContentCatalog`

Loads, validates, and queries the pinned content package. It does not store runtime state or perform random draws.

### 18.3 `CategoryConfigurationService`

Validates non-empty enabled sets/dependencies, advances revisions, and derives exact integer selection ranges. It does not alter active rounds or Legacy.

### 18.4 `CascadeEngine`

Selects enabled category, prevents excessive repetition, chooses upgrade/modifier, and generates two visible cards. It returns immutable decisions and does not persist or render.

### 18.5 `QuizEngine`

Selects objective/Ambos questions, evaluates objective correctness, derives post-vote leaders/percentages, enforces repetition and first-vote cap, and decides streak continuation. It does not award/persist points directly.

### 18.6 `SurpriseScheduler`

Applies eligibility, 25% trigger, non-consecutive-participation rule, checkpoint selection, and one-question resolution. It never changes the underlying round outcome.

### 18.7 `ScoreService`

Normalizes nickname identity, validates one-point earning events, derives cumulative ranking, and prevents duplicate awards. It does not authenticate people.

### 18.8 `RoundStateMachine`

Enforces legal transitions from invitation through celebration, including quiz streaks and interrupted surprise checkpoints. It does not own durable state.

### 18.9 `LegacyChallengeService`

Decides Legacy reveal/refusal/completion/succession and enforces active-or-pending invariant. It does not moderate custom text automatically.

### 18.10 `EventJournal`

Allocates sequences, appends complete batches, updates projections, supports replay, and retains the local source of truth. It does not decide game behavior.

### 18.11 `BackupService`

Generates checksummed JSON/CSV, verifies staged imports, reconstructs read-only sessions, and enforces purge proof. It does not claim a download reached external storage.

### 18.12 `OperatorConsole`

Exposes safe commands, results, readiness, and backup status behind a PIN. It cannot bypass the journal.

## 19. Failure Handling

- **Network unavailable:** Continue normally from cached assets; no runtime data feature depends on network.
- **Local write failure:** Do not advance the semantic state; show operator retry/export diagnostics.
- **Reload mid-animation/round:** Replay journal and resume the next committed semantic state.
- **Duplicate tap/reload:** Idempotent command IDs prevent duplicate votes, points, prizes, and successions.
- **Concurrent tab/window:** Secondary context is read-only; expired takeover requires operator confirmation and replay.
- **Persistent storage denied:** Require explicit risk acknowledgment and a current backup before continuing an existing session.
- **Storage pressure:** Warn, request external export, and block destructive purge.
- **Invalid content:** Block live mode with exact validation errors.
- **All categories disabled:** Reject without changing current configuration.
- **Configuration saved mid-round:** Apply only to the next round.
- **Quiz disabled:** Never schedule a Teste Surpresa or reference Quiz content indirectly.
- **No eligible next Ambos question because of the cap:** End that streak with celebration. A validated Franco/Lustri pool cycles and never ends through exhaustion.
- **Ambos percentages tied:** Every tied leader counts as success.
- **Fifth first-vote success:** End the ordinary Ambos streak. A prior surprise may have supplied the first of those five; the surprise itself cannot be fifth because it precedes ordinary answers.
- **Animation interruption:** Resume semantic state; visuals never own truth.
- **GitHub Pages unavailable after installation:** The cached launcher and pinned immutable build continue; reinstall/update/import of an uncached build is unavailable until service returns.
- **New deployment during open session:** The updated launcher still routes that session to its retained immutable build. Missing/mismatched archives block writes rather than falling back to current code.
- **Corrupt JSON import:** Keep staged data isolated and do not alter local sessions.
- **Lost/cleared iPad:** Only the latest externally stored verified JSON can be recovered; later local-only records are unrecoverable.
- **Inappropriate Legacy:** Reject/replace with logged operator action.
- **Participant leaves during succession:** Block new rounds until operator activates a safe suggestion.
- **WhatsApp unconfirmed:** Keep unresolved or allow operator-authorized refusal.
- **Prize unavailable:** Substitute an equivalent without inventory tracking.

## 20. Testing and Acceptance

### 20.1 Unit/domain

- Exact category-weight boundaries for every non-empty subset of three categories.
- Single-category deterministic outcome and no disabled visual/category leakage.
- Configuration revisions and active-round pinning.
- Guaranteed Premium and deterministic Superprize without reload redraw.
- Superprize remains pending across one-card refusal and resolves exactly once for terminal Quiz, Mission, accepted Prize, completed Legacy, all-card refusal, desist, and operator/technical abandonment.
- Objective Quiz correct/wrong/desist streak behavior and one-point idempotency.
- Objective pools cycle deterministically without immediate repetition and cannot terminate a valid streak through exhaustion.
- Ambos after-vote counts, largest-remainder percentages totaling 100, leader/tied-leader success, minority ending, and exact copy.
- Zero-prior-vote 100% behavior and cap at exactly five within one participation.
- Prefer voted Ambos questions, relax recent exclusions oldest-first, and celebrate on exhaustion.
- First-participation Surprise eligibility; integer boundary draws 24/25; both checkpoints; max one; completed/abandoned non-consecutive rule; Quiz-disabled exclusion; and underlying-round invariance.
- Surprise answer points, minority copy, increment from zero to one first-vote success followed by an ordinary streak reaching five, reservation exclusion, and exact resume after reload.
- Exact event payload validation and every required atomic batch from Section 14.2, including triggered/ineligible/non-triggered decision shapes.
- NFC/Unicode-White_Space/`pt-BR` nickname fixtures, cumulative reuse, anonymous exclusion, stable tie ordering, and duplicate-name disclosure.
- Legacy invariants, refusal, succession, rejection, operator fallback, and replacement legality.
- Prize selection atomically records reveal but not announcement/resolution; accept/equivalent announces and resolves, refusal returns with modifier pending. Legacy selection records reveal; completion/refresh commits exact suggestion-set revisions and reloads them without redraw.
- Content validation, safety alternatives, references, and removal of every Tribunal/Júri artifact.
- Export materialization and formula-safe CSV.

### 20.2 State machine and atomicity

- Every allowed transition for Quiz, Mission, Prize, Legacy, and Surprise.
- Transaction abort before/after every vote/point/next-question commit leaves complete prior or next state only.
- Reload at every durable state, including both surprise checkpoints and percentage reveal.
- Double tap cannot duplicate vote or point.
- Category change during every active state affects only next round.
- Each category as sole-enabled; only Quiz permits Surprise.
- Every refusal path, all-cards-refused, Quiz desist, operator emergency, and pending-Legacy recovery.
- Superprize resolution remains atomic with underlying activity.

### 20.3 Local persistence and backup

- Offline first reload after one controlled online installation.
- Browser close/reopen with active round and accumulated scores.
- Newer builds never upgrade/open an older build's runtime database name; launcher registry remains schema-v1 compatible; migration copies and atomically repoints while leaving source bytes intact.
- Writer lease/read-only secondary tab/confirmed takeover.
- Persistence denied and storage-pressure warning paths.
- Backup warning at exactly 10 rounds and persistence until new JSON generation.
- Verifying an older backup does not reset the generation counter or warning.
- RFC 8785 payload fixtures, uppercase SHA-256, excluded envelope checksum field, JSON generation offline, tamper detection, gap/incomplete transaction rejection, staged re-import, projection equivalence, and confirmed writable activation.
- Existing-session imports cover divergent conflict, older/equal verification-only, imported strict superset with confirmed snapshot/replacement, empty-install activation, and closed-session read-only enforcement.
- Post-close final backup generation, close/new/purge gates, and rejection of stale/open/prefix backups as purge proof.
- Simulated complete local loss restores exactly through the latest JSON and documents loss of later events.

### 20.4 GitHub Pages/PWA

- Production artifact contains no server URL, credential, secret, synthetic fixture, or development content.
- Launcher and every real immutable artifact load at the exact repository subpath with assets confined to their proper mount.
- Manifest start URL, launcher worker exclusion of `/builds/**`, nested build-worker scopes, and scope precedence are verified.
- Install, refresh, portrait/landscape, and offline reload succeed in Playwright WebKit and the actual iPad.
- After deploying a newer launcher/current pointer, an open or restored older session still enters and offline-reloads its retained `appBuildId`; a new session uses the new pointer.
- Archive tests reject overwrite, checksum drift, missing referenced build, unsupported migration without archive, and candidate artifacts above 800 MB.
- GitHub Actions deploys only after every validation gate passes.
- Published URL reports expected build/content IDs.

### 20.5 Visual/accessibility/performance

- All participant text/targets/spacing/contrast thresholds from Section 4.4.
- No white-on-white state in normal, disabled, loading, error, percentage, or animation frames.
- Touch-only use, visible focus, on-screen keyboard for nickname/custom Legacy, and no hover dependency.
- Reduced-motion equivalents for every spectacle beat and Teste Surpresa.
- Cached offline cold start ≤3 seconds on acceptance iPad.
- Touch acknowledgment ≤100 ms p95.
- No more than five consecutive frames below 30 fps during rehearsed animation; target 60 fps.
- Normal cascade ≤20 seconds; each reveal ≤8 seconds; skip exposed after 1 second.
- Surprise entrance interactive within approximately 3–4 seconds or immediately after reduced-motion alert.

### 20.6 Physical rehearsal

Before the party:

1. Publish through GitHub Pages and install the PWA on the event iPad.
2. Confirm public URL, launcher, repository-subpath assets, current/immutable build IDs, storage persistence, and offline reload.
3. Run at least 20 participations across all categories and every single-category mode.
4. Run Franco/Lustri streaks through correct, wrong, desist, and exhaustion paths.
5. Seed Ambos votes; verify 100% first vote, five-first-vote cap, majority, tie, minority copy, percentages, and cumulative scores.
6. Trigger both Surprise checkpoints, verify no consecutive participation and exact underlying reward resume.
7. Complete at least three Legacy successions.
8. Generate backup after at most 10 rounds, save it to Files/iCloud, re-import it, and match checksums/projections.
9. Export every CSV and inspect accents/formula safety.
10. Simulate a second tab, reloads, offline operation, deploy a newer launcher, and prove the open session remains on its immutable build.
11. Close/archive the rehearsal, restore from JSON, prove equivalence, and purge only after proof.
12. Run bright/dim, portrait/landscape, reduced-motion, touch, timing, and frame-rate checks on the actual device.
13. Start the real party session, confirm the Legacy seed and enabled categories, then immediately generate/store its initial backup.

### 20.7 Completion criteria

The product is event-ready when:

- Event content validates and contains no Tribunal/Júri artifacts.
- All participant/operator flows pass on the target iPad.
- Every major flow meets the shared spectacle standard and accessibility alternatives.
- Quiz points accumulate correctly by nickname and anonymous play remains supported.
- Ambos totals, percentages, named votes, and majority outcomes rebuild exactly after reload/export/import.
- Teste Surpresa follows its probability/checkpoint/non-consecutive rules and never changes the underlying reward.
- Offline operation and reload require no server.
- Complete JSON/CSV export succeeds and a selected external JSON backup re-imports with matching checksums.
- The operator can run any non-empty enabled-category subset without altering active rounds or losing history.
- GitHub Pages deployment, repository-subpath PWA, and offline installation pass on the event iPad.
- The operator explicitly accepts that records newer than the latest external export cannot survive loss/clearing of the iPad.
- A rehearsal operator completes ordinary rounds and backup recovery without developer assistance.

## 21. Fixed Technical Direction

- Front end: React, TypeScript, and Vite.
- Persistence: IndexedDB through a typed wrapper.
- Validation: runtime schemas shared by content, events, and backups.
- PWA: repository-subpath launcher plus retained immutable build subtrees and correctly nested service-worker scopes.
- Hosting: GitHub Pages only, deployed through GitHub Actions.
- Runtime backend: none.
- Test layers: unit/domain, IndexedDB integration, React component tests, Playwright WebKit, and actual-iPad rehearsal.
- Visual implementation: CSS custom properties, SVG, and Web Animations or a comparably lightweight client-only animation layer.

Library selection may change during implementation planning only if it preserves all contracts and acceptance criteria above.
