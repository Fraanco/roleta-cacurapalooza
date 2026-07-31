# Cacurapalooza Webapp — Design Specification

**Date:** 2026-07-30  
**Status:** Superseded on 2026-07-31 by `2026-07-31-cacurapalooza-webapp-design-v2.md`
**Primary device:** One roaming iPad, minimum iPad 8th generation (A12) running iPadOS 17/Safari 17 or later  
**Event:** Cacurapalooza, a joint birthday party for Franco and Lustri

## 1. Purpose

Cacurapalooza is a party-entertainment webapp operated on a roaming iPad. A facilitator approaches guests and invites them into short, theatrical interactions that encourage social contact, create memories for the birthday celebrants, test guests' knowledge of Franco and Lustri, and occasionally distribute simple physical prizes.

The experience must be understandable without prior instructions, survive intermittent internet access, preserve all non-media interaction data, restore a lost iPad session from cloud backup, and keep most rounds between 30 and 90 seconds. Rare Superprize rounds may last 3–5 minutes.

## 2. Product Principles

1. **Spectacle before complexity.** The interface creates anticipation through a Temu-inspired reward cascade, but each decision remains simple.
2. **Every result feels valuable.** Wrong quiz answers, refusals, and ordinary outcomes are reframed as positive or humorous alternatives.
3. **The party is the game board.** Most activities move guests away from the screen and toward other people.
4. **Consent is part of the mechanic.** Alcohol, media, touch, embarrassment, and interaction with third parties always have safe alternatives or opt-outs.
5. **No single copy of important data.** Events are written locally first, synchronized to cloud backup, and exportable.
6. **No unnecessary identity.** A nickname is optional. Tribunal questions, private state, and votes are stored separately from the ordered interaction journal. The product prevents direct field/key linkage and never persists a Tribunal nickname. It does not promise statistical anonymity when a very small number of people vote and outside observers know who participated.
7. **Fast recovery.** Reloads, connectivity loss, and rejected challenges must not break the party flow.

## 3. Scope

### 3.1 Included

- Optional nickname or anonymous play.
- Temu-inspired spin-and-reveal cascade.
- Four wheel categories: Quiz Cacura, Missão Cacura, Tribunal Cacura, and Prêmio Instantâneo.
- Runtime category controls in the operator console, allowing any subset of the four wheel categories to be enabled, including a single-category mode, while suppressing disabled category content even when another flow could otherwise invoke it.
- Two visible cards from the selected category plus one always-available hidden Desafio Legado card.
- Superprize modifier that can make any category rarer, longer, or collective.
- Desafio Legado chain seeded with a system-authored first challenge.
- Operator validation for media missions, custom Legacy challenges, and physical completion.
- Individual, secret Tribunal voting.
- Local-first event journal, privacy-separated Tribunal vote ledger, bidirectional cloud backup/restore, and JSON/CSV export.
- PIN-protected operator console and post-party results.
- Static, structured content file maintained with the project.
- Offline-capable installable webapp for iPad.

### 3.2 Explicit non-goals

- Guest accounts, authentication, phone collection, or profiles.
- Public leaderboard.
- Real-time multiplayer on guests' phones.
- WhatsApp API integration or automatic verification.
- Camera capture or storage of photos and videos.
- Physical-prize inventory management.
- In-app content-management system.
- Automatic moderation of guest-written challenges.
- Monetary prizes, purchases, betting, or genuine scarcity claims.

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

### 4.3 Contrast and legibility

- White text on white or near-white backgrounds is prohibited.
- Body text on paper or light surfaces uses black or another verified dark ink.
- White text is allowed only on sufficiently dark orange, blue, pink, or black surfaces.
- Normal text meets WCAG AA contrast of at least 4.5:1; large text and graphical controls meet at least 3:1.
- Print textures remain decorative and do not sit behind small text, answer options, or critical instructions.
- Interactive targets are at least 48 × 48 CSS pixels with at least 8 CSS pixels between adjacent targets.
- Participant body text is at least 20 CSS pixels; operator-only dense data may use 16 CSS pixels.
- Keyboard focus is visible with at least 3:1 contrast against adjacent colors.
- Essential meaning cannot depend on sound, hover, or color alone.
- A reduced-motion mode must preserve the full flow without long animations.

## 5. Roles

### 5.1 Participant

- May enter a short nickname or play anonymously.
- Spins the wheel, chooses a card, and completes or refuses an activity.
- Uses their own phone for required photos, videos, and WhatsApp messages.
- May author the next Legacy challenge after completing the current one.

### 5.2 Roaming operator

- Introduces the experience and performs short presenter lines for special outcomes.
- Confirms mission completion and WhatsApp delivery when required.
- Approves or rejects custom Legacy challenges.
- Can recover, skip, or end a blocked round through the operator console.
- Can enable or disable wheel categories for subsequent rounds, provided at least one remains enabled.
- Distributes physical prizes without recording inventory.

### 5.3 Cacuras

- Access post-party Tribunal results and the full interaction history.
- Export JSON and CSV.
- May use the operator console if given the PIN.

## 6. Core Experience Flow

```mermaid
flowchart LR
    A["Optional nickname"] --> B["Spin wheel"]
    B --> C["Category reveal"]
    C --> D["Guaranteed upgrade"]
    D --> Q{"Quiz?"}
    Q -->|"Yes"| S["Choose Franco, Lustri, or Ambos"]
    Q -->|"No"| E["Choose one of three cards"]
    S --> E
    E --> F["Activity"]
    F --> G["Operator validation when required"]
    G --> H["Celebration, title, or prize"]
    H --> I["Next participant"]
```

### 6.1 Main state machine

1. **Idle/invitation**
   - Displays the Cacurapalooza logo and a single large start action.
2. **Optional identification**
   - Offers a nickname field and an equally prominent “Jogar anonimamente” action.
3. **Spin**
   - The participant performs the primary touch gesture.
4. **Category reveal**
   - The wheel lands on one of the categories enabled in the configuration pinned when the round started.
5. **Guaranteed upgrade**
   - The internal base outcome would expose one category activity.
   - The guaranteed Premium upgrade has a concrete benefit: it exposes two distinct visible activity cards instead of one.
   - A deterministic rarity draw also has an 8% default chance of upgrading the round to Superprize. The content package may set this probability between 0% and 20%.
   - The selected tier and any `modifierId` are committed before cards appear.
   - Premium or Superprize never removes a choice or makes a reward worse.
6. **Card selection**
   - If the category is Quiz, the participant first chooses Franco, Lustri, or Ambos; only then does the engine bind two distinct eligible question IDs to the visible cards.
   - Two visible cards belong to the selected category.
   - The third card is the hidden active Desafio Legado.
7. **Activity**
   - Runs the category-specific flow or the Legacy flow.
   - Any revealed activity may be refused. The refusal is durably recorded, that card is disabled for the current round, and the participant returns to remaining cards.
   - If every available card is refused, the round ends with neutral celebratory copy and no penalty.
8. **Validation**
   - Appears only when completion needs operator confirmation.
9. **Celebration**
   - Shows a title, confetti, victory copy, and any announced physical prize.
10. **Reset to invitation**
    - Clears transient participant data and starts a fresh round.

### 6.2 Timing

- Invitation and optional nickname: 5–15 seconds.
- Spin, reveal, upgrade, and cards: 10–20 seconds total.
- Normal activity: 20–70 seconds.
- Superprize activity: 3–5 minutes.

No individual reveal animation may exceed 8 seconds. The normal spin-to-cards cascade must finish within 20 seconds. Animations must expose a skip control after 1 second and be skippable by the operator after their first essential beat.

### 6.3 Normative transition and commit rules

Every durable command follows one boundary:

1. The UI submits a command to `DomainCoordinator`.
2. Pure domain components decide one event or an atomic event batch.
3. `DomainCoordinator` opens one IndexedDB transaction spanning the interaction journal, private vote ledger when applicable, projections, and their outboxes.
4. The transaction commits every record or none. Ordinary commands touch only the interaction stores; Tribunal commands may touch both ledgers without persisting a shared correlation key.
5. Only after the transaction succeeds may the UI enter the next semantic state.

| Current state | Command | Durable result | Next/recovery state |
|---|---|---|---|
| Any participant state in an open, writable party session | Save category availability | `category_availability_changed`; any active round retains its pinned revision | Same participant state |
| Idle | Start round | `round_started` without nickname, pinning the current category-configuration revision and enabled category IDs | Identification |
| Identification | Enter nickname or anonymous | Nickname remains transient; no identity event is written yet | Spin |
| Spin | Complete spin | Atomic `wheel_spun`, `category_revealed`, `upgrade_applied`; transient nickname is immediately discarded if category is Tribunal | Quiz subject or offer generation |
| Quiz subject | Choose Franco/Lustri/Ambos | Atomic `quiz_subject_selected`, `cards_presented`; nickname may now be attached to non-Tribunal round events | Card selection |
| Mission/Prize category | Generate offer | `cards_presented` with two content IDs | Card selection |
| Tribunal category | Generate offer | Generic `tribunal_offer_prepared` plus one private pending-offer record containing the two question IDs; no shared identifier | Card selection |
| Card selection | Select ordinary visible or Legacy card | `card_selected` | Activity/reveal |
| Tribunal card selection | Select visible Tribunal slot | Generic `tribunal_card_selected` with slot only; private pending offer marks the slot selected in the same local transaction | Tribunal ballot |
| Tribunal ballot | Cast vote | Private vote + vote outbox, generic `tribunal_resolved`, any `superprize_resolved`, and event outbox in one local transaction | Celebration |
| Category activity | Refuse | `activity_refused`; selected card/slot disabled | Card selection, or `round_abandoned(reason=all_cards_refused)` plus neutral celebration |
| Legacy activity | Refuse | `legacy_refused`; Legacy card disabled for this round | Visible-card selection, or `round_abandoned(reason=all_cards_refused)` plus neutral celebration |
| Activity | Submit answer/action | Category result event | Validation or celebration |
| Validation | Operator confirms/rejects | Category-specific resolved event or `activity_refused` | Celebration or card selection |
| Legacy activity | Operator confirms completion | `legacy_completed` | Legacy successor pending |
| Legacy successor pending | Approve successor | Atomic archive-old/activate-new batch | Celebration |
| Active round except Legacy successor pending | Operator ends round | `round_abandoned` with reason | Idle |
| Legacy successor pending | Operator recovery/end request | Operator must activate a safe system successor; atomic `legacy_successor_approved` and `round_abandoned`/`round_completed` | Idle |
| Celebration | Finish | `round_completed`; transient nickname cleared | Idle |

Reload recovery replays committed events and returns to the next state in this table. Uncommitted visual animation state is discarded.

`legacy_refused` is the only refusal event for a revealed Legacy card; `activity_refused` is the only refusal event for category cards. If a refusal disables the last available card, the same event transaction also appends `round_abandoned` with `reasonCode=all_cards_refused`.

The operator may replace an active Legacy only from Idle, with no presented offer referencing that challenge. If a round has already presented it, the operator must first abandon that round, return to Idle, and then replace the Legacy. `LEGACY_SUCCESSOR_PENDING` has no active challenge to replace; it must be resolved by successor activation.

Category-availability changes never mutate a round already started. Each `round_started` event pins the current configuration revision and enabled-category set; later operator changes first affect the next round.

## 7. Wheel Categories

### 7.1 Quiz Cacura

After the wheel selects Quiz and before cards are generated, the participant chooses:

- Franco
- Lustri
- Ambos

The engine then binds two distinct eligible question IDs for that subject to the two visible cards. Card artwork may reveal a question style or teaser, but the full question appears only after selection.

**Correct answer**

- Reveals the explanation.
- Awards a celebratory title and may announce a physical prize.

**Incorrect answer**

- Reveals the correct answer and explanation.
- If Missão Cacura is enabled in the round-pinned configuration, starts the question's required `failureMissionId`, which references a validated Missão Cacura.
- If Missão Cacura is disabled, uses the question's required `failureCelebrationId`: a short positive reveal/title with no mission, category activity, validation step, or penalty.
- An invoked failure mission follows the same consent, alternative, validation, refusal, and event rules as any other mission.
- Does not show a zero score or defeat state.

### 7.2 Missão Cacura

Mission subtypes share the same outer flow:

- Social interaction.
- Toast or alcohol-free equivalent.
- Photo.
- Video.
- Performance or imitation.
- Find or involve specific people.

Each mission declares:

- Prompt.
- Approximate duration.
- Validation mode: self-contained or operator confirmation.
- Whether media is required.
- WhatsApp recipient: Franco, Lustri, both, or none.
- Consent requirement.
- Alcohol-free alternative when applicable.

The app never captures media. The participant records and sends it on their own phone. The operator confirms delivery before the success state when delivery is required.

### 7.3 Tribunal Cacura

Tribunal is an individual, secret voting experience.

- The participant sees one “quem é mais provável?” question.
- Available answers are defined per question, normally Franco, Lustri, or Ambos.
- When Tribunal is selected, any transient nickname is discarded before any identity-bearing event is written.
- The vote is stored in the separate privacy ledger described in Section 12.4, not in the ordered interaction journal.
- No partial result is shown during the party.
- Aggregates are visible only in the protected results area.

An occasional Superprize may create an in-person “Júri Popular,” but this live result is a separate mission, is eligible only when Missão Cacura is enabled for the round, and does not expose the secret Tribunal totals.

### 7.4 Prêmio Instantâneo

The two visible cards contain positive reward announcements such as:

- Shot.
- Alcohol-free equivalent.
- Sticker.
- Small event keepsake.

The app records what it announced but does not track inventory or confirm delivery. The operator may substitute an equivalent reward in person.

Disabling Prêmio Instantâneo suppresses its wheel outcome and all references to `instantPrizes` content. It does not suppress a generic sticker, shot/non-alcoholic equivalent, or keepsake used only as celebratory reward metadata by another enabled activity or Superprize.

### 7.5 Runtime category availability

The protected operator console exposes one on/off control for each of the four wheel categories.

- At least one wheel category must remain enabled. The interface disables the final off control and the domain layer independently rejects an empty enabled set.
- The operator reviews the resulting set and explicitly saves it; an unsaved toggle has no effect.
- Saving creates a new monotonic `configurationRevision` and a durable `category_availability_changed` event.
- A saved change applies only to rounds started afterward. An active round continues with the enabled-category set pinned in its `round_started` event.
- Disabled categories remain in the content package, history, results, and exports. Disabling never deletes prior data or resets repetition history.
- “Disabled” applies to both direct wheel outcomes and indirect invocation of that category's activity content. A disabled category's Quiz questions, missions, Tribunal questions, or `instantPrizes` records cannot be selected as a fallback, combined activity, or modifier dependency.
- Base `categoryWeights` form exact cumulative integer ranges across only the enabled categories. Disabled categories have zero effective probability.
- The “no more than twice consecutively” category rule applies only when another enabled category has positive effective weight.
- With exactly one enabled category, the wheel still performs its theatrical spin and visually repeats that category across its segments, then deterministically lands on it. No disabled category may flash as a possible result.
- The two visible cards come from the selected enabled category. The hidden Desafio Legado remains the third card and is not controlled by these category toggles.
- Superprize remains a modifier, not a category, and follows its existing probability and eligibility rules.
- Desafio Legado is the deliberate exception: it is a transversal hidden option, not a wheel category, and remains available even if its authored challenge resembles a mission.
- A category cannot be enabled if the pinned content snapshot does not satisfy that category's live-content requirements; the save action shows the exact validation error.
- Every category has a validated solo-safe Superprize modifier, so dependency filtering can never make a non-empty category subset unsavable.

The initial party-session configuration enables all four valid categories at `configurationRevision=1`. The operator may save a narrower set during setup before the first round.

## 8. Superprize Modifier

Superprize is not a wheel category. It is the rare tier selected during the guaranteed-upgrade step.

Normative behavior:

- Default probability is 8%; content may configure 0–20%.
- The rarity draw and selected `modifierId` are committed in `upgrade_applied` before cards appear.
- A modifier declares eligible categories, `requiredCategoryIds` for every category-content type it invokes, additional instructions, duration, validation mode, optional physical reward metadata, and a refusal-safe fallback.
- A modifier is eligible only when its selected base category and every `requiredCategoryId` are enabled in the round-pinned configuration.
- Combined activities declare every invoked content reference and its category dependency. They cannot silently invoke a disabled category.
- A generic physical reward stored directly as modifier metadata does not require Prêmio Instantâneo. A modifier that references an `instantPrizes` record does require `instant_prize`.
- Exactly one modifier may apply to a round; modifiers never chain.
- The modifier follows whichever card the participant ultimately accepts, including the Legacy card. For Legacy, it may enhance celebration or add a separate safe action but cannot alter the stored Legacy text.
- Refusing a card does not consume the modifier; it remains attached to the round's next accepted card.
- Refusing every card produces `round_abandoned` and no modifier completion.
- A resolved Superprize emits `superprize_resolved` in the same atomic batch as the underlying activity result.
- Reload recovery uses the committed `modifierId`; it never redraws rarity or composition.

A Superprize may combine two activities, involve multiple consenting guests, add a physical prize, increase the reveal, or extend duration to 3–5 minutes. It never removes consent protections or forces media/alcohol participation.

## 9. Desafio Legado

### 9.1 Invariant

Whenever participant rounds are available, there is exactly one selectable active Legacy challenge. The only exception is the explicit `LEGACY_SUCCESSOR_PENDING` state, during which new rounds are blocked until a successor is activated.

At initial event setup, the active challenge is the system-authored `legacySeed` from the content file.

### 9.2 Card behavior

- The Legacy card is always one of the three cards shown after the wheel.
- Its challenge text is hidden before selection.
- It may reveal non-spoiling safety metadata such as duration, “social,” “corajoso,” or “sem álcool.”
- Choosing another card leaves the active Legacy unchanged.

### 9.3 Reveal and refusal

After selecting the Legacy card:

- The participant may accept or refuse after reading it.
- Refusal keeps the current challenge active.
- The participant returns to the two visible category cards and may choose one.
- Refusal is logged without negative copy or public penalty.

### 9.4 Completion and succession

If the Legacy is completed:

1. The operator validates completion.
2. `legacy_completed` marks the old challenge completed and enters `LEGACY_SUCCESSOR_PENDING`.
3. New participant rounds are blocked while this state is pending, so the completed challenge can never be replayed.
4. The participant chooses from three safe system suggestions, requests another set, or writes a custom challenge.
5. A system suggestion can be accepted immediately.
6. A custom challenge requires operator approval.
7. Rejection emits `legacy_successor_rejected` and returns to suggestions or custom editing.
8. Approval atomically archives the completed challenge and activates the next one.
9. If the participant leaves before proposing a valid successor, the operator must select a safe system suggestion. Reload resumes this operator recovery screen.

The operator can replace an inappropriate or impossible active challenge from the protected console. Replacement and reason are logged. A completed challenge is never considered active during successor selection; the single-active invariant is temporarily satisfied by the explicit `LEGACY_SUCCESSOR_PENDING` sentinel, which is not selectable by participants.

## 10. Safety Rules

- Alcohol-based prompts always expose a non-alcoholic equivalent with equal visual status.
- No challenge can require unwanted touch, harassment, property damage, illegal behavior, dangerous ingestion, driving, nudity, or disclosure of private information.
- Recording or involving a third party requires that person's consent.
- Participants may refuse any activity and choose another visible card.
- Custom Legacy challenges are never activated before operator approval.
- The interface avoids deceptive scarcity. Urgency language is visibly theatrical and has no financial consequence.
- The operator console contains a one-tap emergency end-round action.

## 11. Content Model

The app consumes one versioned structured content package committed with the project.

### 11.1 Required collections

- `quizQuestions`
- `missions`
- `tribunalQuestions`
- `instantPrizes`
- `legacySuggestions`
- `legacySeed`
- `celebrationCopy`
- `categoryWeights`
- `superprizeRules`
- `whatsAppRecipients`

### 11.2 Content validation

Before a content version can run:

- Every item has a stable unique ID.
- Quiz questions have a valid subject, answer set, correct answer, explanation, resolvable `failureMissionId`, and resolvable non-activity `failureCelebrationId`.
- Every alcohol-related mission has a non-alcoholic equivalent.
- Every media mission declares a recipient and operator validation.
- Every alcohol-bearing instant prize references an equal-tier non-alcoholic alternative.
- Every Superprize modifier declares whether it adds alcohol, media, or additional guests.
- Every Superprize modifier declares `requiredCategoryIds` matching all referenced category content; dependency derivation is validated rather than trusted from the authored list.
- An alcohol-bearing modifier references an equal-tier non-alcoholic alternative.
- A media-bearing modifier declares recipient, operator validation, and third-party consent copy.
- A modifier involving additional guests declares consent instructions and a refusal-safe fallback that preserves the underlying activity.
- Tribunal options are non-empty and valid for the question.
- Legacy seed and suggestions pass the same safety schema as missions.
- There are at least two distinct eligible items for Missão and Prêmio Instantâneo.
- There are at least two distinct eligible Quiz questions for each of Franco, Lustri, and Ambos.
- Tribunal has at least two eligible questions; cards may tease question themes, but the selected question remains hidden until the card is chosen.
- When Superprize probability is greater than zero, every category has at least one solo-safe eligible modifier whose `requiredCategoryIds` is empty or contains only its own base category. Therefore every non-empty enabled-category subset retains an eligible modifier for each possible selected category.
- Superprize probability is between 0% and 20%, inclusive.
- Category weights are positive safe integers no greater than 1,000,000. Selection uses cumulative integer weights rather than floating-point normalization.
- References between content items resolve.
- Any runtime enabled-category set contains at least one category and includes only categories that satisfy their category-specific live-content requirements.
- Every disabled-category dependency has a validated same-flow fallback that invokes no disabled category; Quiz uses `failureCelebrationId`, while ineligible modifiers are excluded before the rarity/modifier draw.

If validation fails, the app stays in operator setup mode and lists specific errors. Invalid content is never used in a live round.

### 11.3 Repetition and pool exhaustion

- The default recent-content exclusion window is the last five shown content IDs per category and Quiz subject.
- An offer never contains the same content ID twice.
- If fewer than two eligible unseen items remain, the engine relaxes exclusions oldest-first until two distinct items are available.
- If two distinct eligible items still do not exist, content validation has failed and live mode remains blocked.
- A category cannot be selected more than twice consecutively while another enabled category has positive weight.
- Non-Tribunal selected content IDs and eligibility inputs are committed in `cards_presented`. Tribunal question IDs are committed only in the private pending offer. Reload never redraws either offer.

### 11.4 Runtime configuration projection

Category availability is party-session state, separate from the immutable content package.

- The projection contains the monotonic `configurationRevision` and the non-empty `enabledCategoryIds` set.
- `enabledCategoryIds` is always serialized in canonical enum order: `quiz`, `mission`, `tribunal`, `instant_prize`. Equality and checksums operate on this canonical form.
- Revision 1 is established in the session manifest and local setup state when the session is created.
- Each saved change increments the revision exactly once and is reconstructed from `category_availability_changed` events.
- Each round copies its revision and enabled set into `round_started`; replay therefore uses the historical configuration for that round even if the current configuration later changes.
- The current projection and full configuration-change history synchronize and export with the ordinary interaction journal.
- Configuration changes are accepted only while the party session is open and this installation holds the writer lease. Closing, sealed/archived, secondary-tab read-only, and restored read-only sessions reject the command without appending an event.

For selection, enabled categories retain their base integer weights in canonical order. `categoryDraw` is an integer in `[0, sumOfEnabledWeights)`, and cumulative ranges select the category. In single-category mode, `categoryDraw=0` by convention. Display percentages are derived from the exact integer ratio and rounded to one decimal place only for operator preview; displayed rounding never participates in selection, equality, replay, or checksums.

### 11.5 Party-session content pinning

- Every deployed immutable client build has an `appBuildId`, event-schema version, and permanent `/builds/{appBuildId}/` URL.
- Starting a real party session pins `appBuildId`, event-schema version, validated content semantic version, and content SHA-256 digest.
- The complete validated content snapshot is stored locally and uploaded with the cloud session manifest.
- The cloud manifest stores the immutable build URL and build-asset manifest. Hosted build assets must be retained until the last referencing cloud session is explicitly deleted.
- A service-worker update may download in the background but cannot activate a new app shell or content package while a party session is open.
- Reload uses the pinned client build and content snapshot.
- Recovery uses the current client only if it declares and passes deterministic migrations from the pinned event-schema version. Otherwise it loads the immutable historical build.
- Migrations produce a replay projection without rewriting original event/vote records, and each supported source version has fixture-based checksum tests.
- If the pinned snapshot is missing locally, live mode is blocked until the exact digest is restored from cloud backup or a verified JSON export.
- If neither a compatible current client nor the immutable historical build is available, recovery remains blocked; release acceptance prohibits deployment in that state.
- Content changes require closing the current party session and starting a new one with a new session ID.

## 12. Data Architecture

### 12.1 Local-first client

The iPad client is an installable PWA and remains fully usable during network loss.

It uses:

- **IndexedDB event journal:** ordered, append-only non-Tribunal interaction records.
- **IndexedDB private vote ledger:** directly unlinked Tribunal vote records in a separate object store.
- **Materialized session state:** current category configuration, current round, and active Legacy derived from the interaction journal; Tribunal repetition/coverage/vote projections derived from the private state and vote ledger.
- **Separate sync outboxes:** interaction-event and private-vote records awaiting cloud acknowledgment.
- **Cache/service worker:** static app shell and versioned content package.
- **Storage API:** requests persistent storage and reports whether persistence was granted.

The app must not run in a private-browsing context for the event. Setup includes a storage-write/reload diagnostic and an explicit operator readiness check.

If persistent storage is denied:

- Live mode is blocked when cloud recovery is unreachable.
- If cloud create/write/read recovery self-tests pass, the operator may accept an explicit risk warning and continue.
- The warning remains visible in the operator console.

Only one writer may operate a party session. The client maintains an IndexedDB writer lease with a 5-second heartbeat and a 15-second expiry. A second tab/window opens read-only and cannot issue commands. Taking over an expired lease requires operator confirmation and rebuilds state from the journal before writing.

### 12.2 Cloud backup and recovery contract

The client synchronizes to a session-scoped API backed by a durable database.

Contract:

- `POST /sessions` creates a party session from its pinned `appBuildId`, event-schema version, build manifest URL, content version, digest, content snapshot, and initial category configuration.
- Session creation returns a scoped write token and a high-entropy recovery secret shown once. The operator downloads a recovery kit containing the session ID and secret.
- `POST /events` accepts complete atomic batches of ordered, versioned interaction records.
- `POST /tribunal-commits` atomically accepts generic ordered Tribunal lifecycle events plus the updated private Tribunal state and, when cast, one privacy-ledger vote. It stores them without an exported join key.
- `GET /recovery-manifest` returns interaction-sequence coverage, private-state revision/checksum, vote count, content digest, and checksums.
- `GET /events`, `GET /tribunal-state`, and `GET /votes` restore acknowledged data when authenticated with the recovery secret.
- `GET /export` produces a server-side recovery export.
- Uses `eventId` as the idempotency key.
- Uses `voteId` as the separate private-vote idempotency key and a monotonic private-state revision for compare-and-swap recovery.
- Treats duplicate event IDs as successful no-ops.
- Accepts or rejects a multi-event transaction as a complete unit.
- Returns acknowledged IDs, contiguous sequence coverage, and checksums.
- Does not control the local game flow.
- Does not require guest authentication.
- Uses a write token scoped to one party session. The recovery secret can rotate a lost or rejected write token.
- Token rotation immediately revokes the previous write token, preventing a replaced/lost device from appending later.
- Sealing a session revokes all write tokens but preserves recovery read/export access.
- `DELETE /sessions` requires recovery-secret authentication plus the server's destructive confirmation challenge.
- Keeps sealed party-session data until a Cacura explicitly deletes it through recovery authentication.

Provider selection is an implementation concern; the client depends only on this contract.

### 12.3 Event record

Every interaction-journal record contains:

- `eventId`
- `eventVersion`
- `eventType`
- `installationId`
- `partySessionId`
- Monotonic `sessionSequence`
- `occurredAt`
- `appBuildId`
- `eventSchemaVersion`
- `contentVersion`
- `contentDigest`
- `commandId`
- `transactionId`
- `transactionIndex`
- `transactionSize`
- Optional `roundId`
- Optional nickname; no Tribunal vote is stored in this journal
- Event-specific payload

`sessionSequence` is allocated inside the same local transaction as the event batch. Events in one transaction use contiguous sequences and share `transactionId`; the backend accepts the whole transaction or none of it. Restore orders transactions by `sessionSequence` and rejects gaps.

Normative payloads:

| Event type | Required payload |
|---|---|
| `category_availability_changed` | `configurationRevision`, non-empty `previousEnabledCategoryIds`, non-empty `enabledCategoryIds` |
| `round_started` | `roundId`, `configurationRevision`, non-empty `enabledCategoryIds` |
| `wheel_spun` | `roundId`, `categoryDraw` |
| `category_revealed` | `roundId`, `categoryId` |
| `upgrade_applied` | `roundId`, `tier`, `rarityDraw`, optional `modifierId` |
| `quiz_subject_selected` | `roundId`, `subject` |
| `cards_presented` | Non-Tribunal only: `roundId`, `categoryId`, exactly two `visibleContentIds`, `legacyChallengeId`, `eligiblePoolDigest` |
| `card_selected` | Non-Tribunal visible card or any Legacy card: `roundId`, `cardKind`, `contentId` |
| `tribunal_offer_prepared` | `roundId`, `visibleSlotCount=2`, `legacyChallengeId`; no question/content IDs |
| `tribunal_card_selected` | `roundId`, visible `slotIndex`; no question/content ID |
| `tribunal_resolved` | `roundId`, `status`; no question, option, vote, or private-ledger ID |
| `activity_refused` | `roundId`, `cardKind`, `reasonCode`, and either non-Tribunal `contentId` or Tribunal `slotIndex` |
| `quiz_answered` | `roundId`, `questionId`, `subject`, `selectedAnswerId`, `isCorrect`; when incorrect, `failureOutcomeKind` plus exactly one `failureMissionId` or `failureCelebrationId` |
| `mission_resolved` | `roundId`, `missionId`, `status`, `validationMode`, `operatorConfirmed`, `mediaRequired`, optional `recipientId` |
| `instant_prize_announced` | `roundId`, `prizeId` |
| `superprize_resolved` | `roundId`, `modifierId`, `status` |
| `legacy_revealed` | `roundId`, `challengeId` |
| `legacy_refused` | `roundId`, `challengeId` |
| `legacy_completed` | `roundId`, `challengeId`, `operatorConfirmed` |
| `legacy_successor_proposed` | `roundId`, `proposalId`, `source`, suggestion ID or custom-text snapshot |
| `legacy_successor_rejected` | `roundId`, `proposalId`, `reasonCode` |
| `legacy_successor_approved` | `roundId`, `oldChallengeId`, complete new-challenge snapshot |
| `legacy_replaced_by_operator` | `oldChallengeId`, complete new-challenge snapshot, `reasonCode` |
| `round_completed` | `roundId`, `status` |
| `round_abandoned` | `roundId`, `reasonCode` |
| `party_session_closed` | `reasonCode`, final event/vote counts, final content digest |

Normative enumerations:

- `tier`: `premium` or `super`.
- `cardKind`: `category` or `legacy`.
- Activity `status`: `completed`, `refused`, `rejected`, or `substituted`.
- Successor `source`: `system_suggestion` or `custom`.
- `failureOutcomeKind`: `mission` or `celebration`.
- `reasonCode`: `participant_declined`, `all_cards_refused`, `operator_rejected`, `consent_missing`, `whatsapp_unconfirmed`, `prize_unavailable`, `invalid_active_challenge`, `operator_emergency`, or `technical_failure`.
- Category IDs: `quiz`, `mission`, `tribunal`, or `instant_prize`.

Unknown enum values are a schema rejection, not silently coerced.

`configurationRevision` begins at 1. A `category_availability_changed` event must advance it by exactly one, and its `previousEnabledCategoryIds` must match the current projection. A mismatch rejects the complete command transaction.

### 12.4 Tribunal privacy model and recoverable private state

Tribunal question IDs, exposure statistics, and votes do not enter the ordered interaction journal.

The private Tribunal store has two record families.

**A. Current privacy state**

- Monotonic private `revision`, used only for private compare-and-swap recovery.
- Optional single pending offer with two question IDs keyed by generic slot A/B and optional selected slot.
- Ordered `recentQuestionIds` window used by the private repetition algorithm.
- Per-question counters: `offered`, `revealed`, `refused`, and `voted`.
- Pinned content version and digest.

The state has no round ID, timestamp, installation ID, journal sequence, nickname, interaction event ID, or shared correlation key.

State changes are normative:

- Preparing an offer sets `pendingOffer`, advances the private revision/window, and increments `offered`.
- Revealing/selecting a Tribunal slot records only the private selected slot and increments `revealed`.
- Refusing a revealed slot increments `refused` and retains remaining offer state.
- A temporary Legacy detour leaves the pending offer intact.
- Completing the Legacy, abandoning the round, or refusing all cards clears `pendingOffer` but retains counters and the recent-question window.
- Casting a vote increments `voted`, clears `pendingOffer`, and writes the final vote record below.

**B. Final private votes**

Each final vote contains only:

- Random `voteId`.
- `questionId`.
- `selectedOptionId`.
- Pinned `contentVersion` and `contentDigest`.

A final vote contains no slot, nickname, round ID, timestamp, journal sequence, installation ID, interaction event ID, or correlation key.

Every generic Tribunal journal transition and corresponding private-state update is one local cross-store transaction and one atomic cloud `/tribunal-commits` operation. Therefore an acknowledged `tribunal_offer_prepared` always restores with its two private question slots and repetition state. A crash before acknowledgment leaves both halves pending locally; a crash after acknowledgment restores both halves.

The UI and CSV expose only per-question aggregates. Recovery JSON contains the final private state and shuffled raw vote set so exact counts and deduplication can be restored. No direct field/key join exists between journal rounds and private data.

**Threat-model limit:** if only one person casts one vote, the aggregate or raw set necessarily reveals what that sole vote was. Someone with outside knowledge of who was using the iPad may infer identity by cardinality. The product promises no stored identity/direct linkage and secrecy during the party, not statistical anonymity against small-sample or external-observation inference.

### 12.5 Synchronization

- Domain-event batches, projection changes, sequence allocation, and outbox entries commit atomically in one IndexedDB transaction.
- Every Tribunal lifecycle command atomically commits the generic journal event/outbox and the updated private Tribunal state/outbox. Casting also writes the final private vote and any generic `superprize_resolved`.
- Cloud synchronization runs asynchronously.
- Network errors, timeouts, HTTP 429, and HTTP 5xx remain pending and retry with bounded exponential backoff.
- HTTP 401/403 pauses synchronization and requires write-token rotation through the recovery secret.
- Schema/version conflicts pause live mode until the pinned client/content pair is restored.
- Malformed or permanently rejected records move to a visible quarantine queue and do not retry forever. A quarantined record blocks “safe backup” status until the operator exports diagnostics or repairs/replaces the session from recovery.
- Partial acknowledgments are allowed only between complete transactions, never inside one.
- Tribunal cross-ledger commits use `POST /tribunal-commits`, which accepts the generic journal transaction, complete updated private state, and optional final vote atomically. It deduplicates by `eventId`, enforces private-revision compare-and-swap, deduplicates an optional vote by `voteId`, and acknowledges every supplied part or none. The database stores no exported join key between them.
- Private revisions process strictly in ascending increments of one. Retrying the already-current revision with identical checksums and IDs succeeds as a duplicate no-op; a gap, stale non-identical revision, or checksum conflict returns a permanent conflict for operator recovery.
- The operator console displays acknowledged, pending, and quarantined counts separately for events, private Tribunal state, and votes.
- Closing or reloading the app does not discard the outbox.
- Cloud acknowledgment never deletes the local journal during the event.

### 12.6 Cloud restore

On a replacement installation:

1. The operator imports the recovery kit.
2. The client downloads the manifest and verifies `appBuildId`, event-schema compatibility, immutable build availability, and content digest.
3. It continues in the current client only after tested migrations pass; otherwise it transfers recovery to the immutable historical build.
4. The compatible client downloads the pinned content snapshot, ordered event transactions, current private Tribunal state, and private votes.
5. It verifies content/data checksums, transaction completeness, and contiguous sequence coverage.
6. It rebuilds the current category configuration and all other projections by replaying original records through any required non-destructive migrations.
7. It validates the private revision/pending offer, restores the private repetition window, and recomputes Tribunal vote aggregates.
8. It compares rebuilt checksums with the recovery manifest.
9. Only after a match does it acquire the writer lease, continue `sessionSequence` from the acknowledged maximum plus one, and rotate the write token.

Cloud recovery restores all acknowledged records. The console must state plainly that locally pending records cannot survive physical loss of the iPad until they have synchronized or been exported.

## 13. Operator Console

The console is hidden from the participant flow and protected by an event PIN. The PIN prevents casual access; it is not treated as high-security authentication.

Capabilities:

- Readiness checks: content validity, writer lease, local storage, persistent-mode status, cloud create/write/read recovery test, and pinned content version.
- While the session is open and writable, view all four wheel categories, toggle any subset, preview exact integer-weight ratios/ranges and dependency consequences, and save a non-empty valid enabled set for subsequent rounds.
- Make single-category mode explicit in the save confirmation while keeping the theatrical wheel and Desafio Legado behavior.
- View an active round and recover or end it, except that `LEGACY_SUCCESSOR_PENDING` must activate a safe successor before leaving the state.
- Approve or reject custom Legacy challenges.
- Replace the active Legacy challenge with a logged reason only from Idle and only when no presented offer references it.
- Resolve a participant-abandoned `LEGACY_SUCCESSOR_PENDING` state with a safe system suggestion.
- View separate event/vote sync status and retry synchronization.
- Inspect quarantined records and rotate a rejected write token through the recovery kit.
- View secret Tribunal aggregates.
- View quiz, mission, reward, and Legacy histories.
- Export complete JSON.
- Export domain-oriented CSV files.
- Seal/archive a party session and start a new one only after backup confirmation.
- Restore an acknowledged session from a recovery kit.

## 14. Results and Export

### 14.1 Post-party views

- Tribunal totals by question.
- Quiz answers and accuracy by Franco, Lustri, and Ambos.
- Most frequently selected and refused missions.
- Mission completion and operator-validation counts.
- Full Legacy chain timeline.
- Announced rewards and Superprizes.
- Participation counts, including anonymous rounds and optional nickname summaries.
- Content coverage: unavailable while its category was disabled, eligible but never offered, offered but never revealed, revealed/refused, and completed/voted counts as applicable.
- Category-configuration history, including the revision used by each round.

### 14.2 JSON export

Contains:

- Export schema version.
- Pinned `appBuildId`, event-schema version, and immutable build manifest URL.
- Content version.
- Content digest and pinned content snapshot.
- Full ordered interaction event journal with transaction boundaries.
- Current private Tribunal state, repetition window, and per-question exposure counters.
- Shuffled private vote records without timestamps or linkage metadata.
- Materialized results.
- Active and historical Legacy state.
- Current category configuration and complete category-configuration change history.
- Derived integer selection ranges and the modifier IDs excluded by category dependencies for each configuration revision.
- Sync coverage, quarantine summary, and checksums.

### 14.3 CSV export

Produces separate files for:

- Rounds.
- Quiz answers.
- Tribunal aggregates.
- Missions.
- Legacy history.
- Announced prizes and Superprizes.
- Category-configuration changes.

### 14.4 Session close, reset, and local purge

“Reset” is split into explicit operations:

1. **Close and archive session**
   - Allowed only when no round or `LEGACY_SUCCESSOR_PENDING` state is active.
   - Requires zero pending/quarantined records before the close command.
   - Writes and synchronizes `party_session_closed`, verifies its acknowledgment, seals the cloud session, and prevents new events in it.
   - If the closing event cannot be acknowledged, the session remains in a recoverable “closing” state and cannot be purged.
   - Cloud data and local journal remain intact.
2. **Start new session**
   - Creates a new `partySessionId`, sequence beginning at 1, content pin, seed Legacy, credentials, projections, and outboxes.
   - It never reuses the old session ID or active Legacy.
3. **Purge archived local session**
   - Deletes that session's local journal, vote ledger, projections, content snapshot, and empty outboxes.
   - It never deletes cloud data.

Before local purge, pending and quarantined counts must be zero and one backup proof must pass against the sealed session:

- A cloud recovery drill downloads the manifest/events/private Tribunal state/votes, validates checksums and contiguous sequence coverage, and successfully rebuilds the session in read-only mode; or
- The operator downloads a JSON export, re-imports that selected file into the verification screen, and the app validates its checksum, content snapshot, event transactions, vote set, and projections.

A browser download notification alone is not proof. Purge requires the operator to type the session name and confirm a second destructive-action prompt.

## 15. Component Boundaries

### 15.0 `DomainCoordinator`

**Responsibility:** Own the command transaction boundary: load current projections, call pure domain deciders, validate the result, and atomically commit all affected interaction, private-vote, projection, and outbox stores.  
**Inputs:** UI/operator commands and current durable state.  
**Outputs:** Committed semantic state or an explicit failure without state change.  
**Does not:** Select content itself, render UI, or transport cloud data.

### 15.1 `ContentCatalog`

**Responsibility:** Load, validate, and query the versioned content package.  
**Inputs:** Structured content document.  
**Outputs:** Validated query interface or explicit validation errors.  
**Does not:** Store runtime state or select random outcomes.

### 15.2 `CategoryConfigurationService`

**Responsibility:** Validate saved enabled-category sets and cross-category dependencies, enforce writable-session status, advance the configuration revision, and derive exact integer selection ranges without mutating immutable content.

**Inputs:** Party-session lifecycle/writer status, current configuration projection, proposed enabled category IDs, validated content/dependency capabilities, and base category weights.

**Outputs:** A rejected command with exact reasons or one `category_availability_changed` decision and its next projection.

**Does not:** Change an active round, delete history, select a category, or control Desafio Legado.

### 15.3 `CascadeEngine`

**Responsibility:** Select an enabled wheel category, prevent excessive repetition, apply upgrades/Superprizes, and generate two visible cards.

**Inputs:** Validated content, round-pinned enabled category IDs, recent-content window, and effective category weights.

**Outputs:** Immutable category/upgrade decision and, after any required Quiz subject choice, an immutable two-card offer.  
**Does not:** Render UI, persist events, or mutate Legacy state.

### 15.4 `RoundStateMachine`

**Responsibility:** Enforce legal transitions from invitation through celebration.  
**Inputs:** Participant actions, immutable round offer, validation results.  
**Outputs:** Pure domain event decisions for a proposed command.  
**Does not:** Own durable state, choose content, append events, or write directly to cloud.

### 15.5 `LegacyChallengeService`

**Responsibility:** Purely decide Legacy reveal/refusal/completion/successor transitions and enforce the active-or-pending invariant.  
**Inputs:** Completion validation, system suggestion, custom proposal, operator decision.  
**Outputs:** Proposed Legacy event batches.  
**Does not:** Own durable state, commit events, or moderate custom content automatically.

### 15.6 `EventJournal`

**Responsibility:** Be the source of truth for non-Tribunal state; atomically assign session sequences, append complete event batches, update projections, and enqueue cloud records.  
**Inputs:** Validated event batches from `DomainCoordinator`.  
**Outputs:** Durable records, projections, replayed state, and commit result.  
**Does not:** Decide game behavior.

### 15.7 `PrivateVoteLedger`

**Responsibility:** Hold the sole pending private Tribunal offer, private revision, repetition window, and per-question exposure counters; replace a completed pending ballot atomically with an unlinkable final vote; enqueue the private half of every Tribunal cloud commit; and derive aggregates.  
**Inputs:** Validated private question slots and selected option after transient nickname disposal.  
**Outputs:** Pending private offer, durable privacy record, outbox record, and aggregates.  
**Does not:** Accept or expose nickname, round ID, timestamp, installation ID, journal sequence, interaction event ID, or cross-ledger correlation key.

### 15.8 `SyncOutbox`

**Responsibility:** Transport complete event transactions, atomic cross-ledger Tribunal commits, and private votes; classify temporary/permanent errors, retry safely, quarantine poison records, and record acknowledgments.  
**Inputs:** Event/vote outboxes and cloud responses.  
**Outputs:** Acknowledged, pending, and quarantined status.  
**Does not:** Block ordinary play while offline.

### 15.9 `CloudRecoveryClient`

**Responsibility:** Create/seal sessions, manage scoped credentials, verify/load the compatible pinned app build, download recovery data, validate coverage/checksums, and rebuild a read-only restored session.  
**Inputs:** Recovery kit, cloud/build manifests, events, votes, pinned content, and deterministic schema migrations.  
**Outputs:** Verified recovery projection or explicit integrity failure.  
**Does not:** Invent missing events or make domain decisions.

### 15.10 `OperatorConsole`

**Responsibility:** Expose safe operational commands and results behind a PIN.  
**Inputs:** Materialized state, current/effective category weights, and operator actions.

**Outputs:** Approved domain commands, exports, and diagnostics.  
**Does not:** Bypass durable event logging.

### 15.11 `ExportService`

**Responsibility:** Generate versioned JSON and domain CSV exports, shuffle directly unlinked votes, and verify a re-imported backup before purge.  
**Inputs:** Durable journal, private vote ledger, pinned content snapshot, and materialized state.  
**Outputs:** Downloadable files, checksums, and re-import integrity result.  
**Does not:** Mutate event state.

## 16. Failure Handling

- **Network unavailable:** Continue locally; queue all events; display pending count only in operator UI.
- **Cloud duplicate:** Server acknowledges the existing event ID; no duplicate result.
- **Cloud authentication failure:** Pause sync, keep local records, and require write-token rotation from the recovery kit.
- **Permanent schema/malformed rejection:** Quarantine the complete transaction, stop automatic retries for it, and mark backup unsafe until resolved or exported with diagnostics.
- **Local write failure:** Do not advance past the affected durable action. Open an operator alert with retry and export options.
- **Reload mid-round:** Rebuild from the event journal and return to the last committed state.
- **Concurrent tab/window:** Secondary context remains read-only. Expired-lease takeover requires operator confirmation and replay.
- **Persistent storage denied:** Block live mode unless cloud recovery self-tests pass and the operator accepts the explicit risk override.
- **Invalid content:** Block live mode and list exact content errors.
- **Attempt to disable every category:** Reject the save without changing the current configuration and explain that at least one wheel category must remain enabled.
- **Attempt to enable a category that is invalid in the pinned content:** Reject the save, preserve the prior configuration, and list the category-specific validation failures.
- **Attempt to save category availability in a closing, sealed/archived, secondary-tab read-only, or restored read-only session:** Reject without appending an event or changing the projection.
- **Configuration saved during an active round:** Commit the new revision, keep the active round on its pinned revision, and apply the change only when the next round starts.
- **Cross-category dependency is disabled:** Use the declared same-flow fallback or exclude the modifier before drawing it; never launch disabled category content.
- **App/content update mid-session:** Keep using the pinned cached shell/content; activate updates only after session close.
- **Historical build recovery:** Use a tested migration or the immutable pinned build; if neither validates, block recovery rather than rewriting original records.
- **Inappropriate custom Legacy:** Reject without replacing the active challenge.
- **Impossible active Legacy:** Operator replaces it and supplies a logged reason.
- **Legacy replacement while referenced:** Reject the command until the presented round is durably abandoned and the app is Idle.
- **Participant leaves during Legacy succession:** Keep new rounds blocked and require the operator to activate a safe system suggestion.
- **Participant refusal:** Return to allowed alternatives without a public penalty.
- **Crash during Tribunal:** The single local cross-store transaction leaves either the previous pending ballot or the complete vote plus generic resolved event; partial private/main state is impossible.
- **WhatsApp delivery not confirmed:** Keep the mission unresolved or allow operator-authorized refusal.
- **Physical prize unavailable:** Operator substitutes an equivalent; inventory remains out of scope.
- **Animation interruption:** Continue from the next semantic state; animation is never the source of truth.
- **Storage pressure:** Warn the operator, request export, and prevent destructive reset until backup criteria are met.

## 17. Testing and Acceptance Criteria

### 17.1 Unit and domain tests

- Category weighting and repetition window.
- Reject an empty enabled-category set in both UI-facing validation and the domain layer.
- Derive exact cumulative integer-weight ranges across enabled categories and give disabled categories zero effective probability.
- Serialize category sets in canonical enum order and select through cumulative integer ranges; verify operator display rounding cannot alter a draw or checksum.
- Test category-draw boundaries at `0`, each cumulative boundary minus one, each cumulative boundary itself, and `sumOfEnabledWeights - 1`.
- Accept a valid single-category configuration and make category selection deterministic while preserving the recorded round configuration.
- Advance configuration revisions by exactly one; reject stale previous sets or skipped revisions.
- Preserve category history and repetition windows across disable/re-enable operations.
- When Missão is disabled, an incorrect Quiz uses only its `failureCelebrationId`; when enabled, it uses the committed `failureMissionId`.
- Exclude Júri Popular, combined-activity, and referenced-prize modifiers whenever any declared or derived category dependency is disabled.
- Validate at least one solo-safe Superprize modifier per category and verify every non-empty category subset remains savable after dependency filtering.
- Allow generic physical reward metadata without enabling Prêmio Instantâneo, but reject/reference-filter any `instantPrizes` content while that category is disabled.
- Exactly two visible cards from the selected category.
- Guaranteed Premium upgrade always produces the two-card benefit; Superprize draw and modifier never redraw on reload.
- Exactly one active Legacy whenever rounds are available, or one blocking successor-pending sentinel.
- Correct atomic Legacy succession.
- Quiz success and failure-to-victory conversion.
- Quiz cards bind only after subject choice and always reference a valid failure mission.
- Every category supports refusal and deterministic return/end behavior.
- Tribunal vote records reject nickname, timestamp, installation ID, sequence, and participant round ID.
- Tribunal ordered events reject question ID, selected option, vote ID, and cross-ledger keys.
- A privacy-join test attempts to correlate the complete exported journal, private state, and shuffled raw vote set through shared fields; it must find no direct shared identifier/key and no persisted nickname. The test documents, rather than claims to eliminate, small-sample/cardinality inference.
- Private Tribunal counters and recent-question windows rebuild exactly after offer preparation, slot reveal/refusal, Legacy detour, abandonment, and completed voting.
- Event IDs and cloud deduplication.
- Complete multi-event transaction acceptance/rejection.
- Main-journal sequence and gap detection.
- Export materialization from event replay.
- Content schema and cross-reference validation.
- Content pool exhaustion and oldest-first exclusion relaxation.

### 17.2 State-machine tests

- Every allowed transition for all four categories.
- Save category availability before a round and verify the next `round_started` pins it.
- Save a different availability set during every durable active-round state and verify the current offer/outcome never changes while the next round uses the new revision.
- Run complete rounds with each category as the sole enabled category; verify the wheel shows only that category while Desafio Legado remains selectable.
- In sole-Quiz mode, answer incorrectly and verify no Missão flow starts; in sole-Tribunal mode, verify Júri Popular is ineligible; in every sole-category mode, verify combined modifiers invoke no disabled category.
- Reject category-availability saves during closing, after sealing, from a secondary read-only tab, and from a restored read-only session, with no new event or checksum change.
- Refusal after Quiz, Missão, Tribunal, Prêmio, and Superprize.
- Refuse Legacy, then select a visible card.
- Complete Legacy, reject one successor, approve another.
- Complete Legacy, simulate participant departure, and recover through operator fallback.
- Reject operator Legacy replacement while any live offer references it.
- Verify that end-round from `LEGACY_SUCCESSOR_PENDING` must install a safe successor.
- Reload at every durable state.
- Operator emergency end-round.
- Superprize variants.

### 17.3 Offline and recovery tests

- Start online, lose connection, complete multiple rounds, reconnect, and verify exact-once cloud results.
- Close and reopen with pending outbox records.
- Reload mid-round.
- Simulate cloud timeouts, duplicate responses, and partial-batch acknowledgment.
- Simulate 401/403 token rotation and permanent malformed-event quarantine.
- Restore the full acknowledged session onto an empty replacement client from the recovery kit.
- Simulate crash/transaction abort immediately before and after private-offer preparation and before/after the atomic vote+journal+outbox commit; recovery must show either the complete previous state or complete next state, never a partial vote.
- Simulate crash after local Tribunal commit but before cloud acknowledgment; `POST /tribunal-commits` must restore exact-once generic event and vote counts through `eventId`/`voteId`.
- After cloud acknowledgment, simulate device loss following offer preparation, each slot refusal, a Legacy detour, all-card abandonment, and completed voting; restore the exact pending offer/private counters/repetition window or final aggregate as appropriate.
- Detect missing sequence, broken transaction, changed content digest, and checksum mismatch.
- Restore a session after deploying a newer app build using both a tested migration path and the immutable historical-build fallback.
- Open a second tab/window and verify that it cannot write or violate Legacy state.
- Deny persistent storage and verify block/override policy.
- Stage an app/content update and verify the open party remains pinned.
- Generate JSON/CSV while offline.
- Restore historical rounds across multiple category-configuration revisions and reproduce each pinned category decision exactly.

### 17.4 iPad usability and performance tests

- Acceptance device: iPad 8th generation/A12 or newer, iPadOS 17/Safari 17 or later; the actual event iPad must run the complete rehearsal.
- Portrait and landscape layouts at the target device's native browser viewport.
- Touch-only use with no hover dependency.
- Readability in bright and dim party lighting.
- All normal text at 4.5:1 contrast; large text and controls at 3:1, including disabled/loading/error states.
- Every participant target at least 48 × 48 CSS pixels with 8 CSS-pixel spacing.
- Reduced-motion flow.
- Cached offline cold start completes within 3 seconds on the acceptance device.
- Touch input produces visual acknowledgment within 100 ms at the 95th percentile.
- Spin/reveal animation targets 60 frames per second and may not exceed five consecutive frames slower than 30 frames per second during rehearsal.
- Normal spin-to-cards cascade completes within 20 seconds; each reveal is at most 8 seconds and exposes skip after 1 second.
- Single-category wheel mode repeats only the enabled category label, remains legible in both orientations, and never visually offers a disabled result.
- Keyboard entry for nickname and custom challenge.

### 17.5 Event rehearsal

Before the party:

1. Install the PWA on the event iPad.
2. Validate storage persistence and cloud connectivity.
3. Run at least 20 simulated rounds covering every category.
4. Disable and re-enable every category, then run at least one round with only one category enabled.
5. Change category availability during an active round and confirm that only the next round changes.
6. Complete at least three Legacy successions.
7. Accumulate and verify Tribunal aggregates.
8. Go offline for several rounds and confirm later synchronization.
9. Restore the acknowledged session on an empty client using the recovery kit.
10. Export JSON and all CSV files, then re-import JSON and verify checksums.
11. Close, archive, start a new test session, and purge the old local copy only after backup proof.
12. Start the real party session with the configured Legacy seed and desired enabled categories.

### 17.6 Completion criteria

The product is ready for the event when:

- All content validates.
- All flows pass on the target iPad.
- Offline rounds survive reload and later synchronize exactly once.
- An acknowledged session restores on an empty client with matching checksums and aggregates.
- The full event history exports successfully.
- The operator can leave any non-empty subset of wheel categories enabled, including one, without altering the current active round or losing historical data.
- Raw Tribunal vote exports contain no nickname, timestamp, installation, journal sequence, round link, or stable vote serialization order. The private state may retain only the bounded question-recency window needed by selection logic.
- No white-on-white or otherwise failing contrast state remains.
- Measured touch, timing, and frame-performance thresholds pass on the event iPad.
- A rehearsal operator can complete ordinary rounds without developer assistance.

## 18. Open Implementation Choices That Do Not Change Product Behavior

The following may be selected during implementation planning without changing this specification:

- Front-end framework and build tooling.
- IndexedDB wrapper library.
- Managed cloud database/provider.
- Hosting provider or local serving method.
- Animation library.
- Exact export library.

Each choice must preserve the component contracts, offline-first behavior, idempotent event synchronization, and target-iPad acceptance criteria above.
