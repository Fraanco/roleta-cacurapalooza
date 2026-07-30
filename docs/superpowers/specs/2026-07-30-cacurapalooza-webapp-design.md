# Cacurapalooza Webapp — Design Specification

**Date:** 2026-07-30  
**Status:** Approved design, pending user review of this written specification  
**Primary device:** One roaming iPad  
**Event:** Cacurapalooza, a joint birthday party for Franco and Lustri

## 1. Purpose

Cacurapalooza is a party-entertainment webapp operated on a roaming iPad. A facilitator approaches guests and invites them into short, theatrical interactions that encourage social contact, create memories for the birthday celebrants, test guests' knowledge of Franco and Lustri, and occasionally distribute simple physical prizes.

The experience must be understandable without prior instructions, survive intermittent internet access, preserve all non-media interaction data, and keep most rounds between 30 and 90 seconds. Rare Superprize rounds may last 3–5 minutes.

## 2. Product Principles

1. **Spectacle before complexity.** The interface creates anticipation through a Temu-inspired reward cascade, but each decision remains simple.
2. **Every result feels valuable.** Wrong quiz answers, refusals, and ordinary outcomes are reframed as positive or humorous alternatives.
3. **The party is the game board.** Most activities move guests away from the screen and toward other people.
4. **Consent is part of the mechanic.** Alcohol, media, touch, embarrassment, and interaction with third parties always have safe alternatives or opt-outs.
5. **No single copy of important data.** Events are written locally first, synchronized to cloud backup, and exportable.
6. **No unnecessary identity.** A nickname is optional. Tribunal votes remain anonymous even when a nickname was supplied for the round.
7. **Fast recovery.** Reloads, connectivity loss, and rejected challenges must not break the party flow.

## 3. Scope

### 3.1 Included

- Optional nickname or anonymous play.
- Temu-inspired spin-and-reveal cascade.
- Four wheel categories: Quiz Cacura, Missão Cacura, Tribunal Cacura, and Prêmio Instantâneo.
- Two visible cards from the selected category plus one always-available hidden Desafio Legado card.
- Superprize modifier that can make any category rarer, longer, or collective.
- Desafio Legado chain seeded with a system-authored first challenge.
- Operator validation for media missions, custom Legacy challenges, and physical completion.
- Individual, secret Tribunal voting.
- Local-first event journal, cloud synchronization, and JSON/CSV export.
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
- Print textures remain decorative and do not sit behind small text, answer options, or critical instructions.
- Touch targets must be suitable for iPad use by standing guests.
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
    D --> E["Choose one of three cards"]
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
   - The wheel lands on one of the four categories.
5. **Guaranteed upgrade**
   - The result is visually upgraded; it never becomes worse.
6. **Card selection**
   - Two visible cards belong to the selected category.
   - The third card is the hidden active Desafio Legado.
7. **Activity**
   - Runs the category-specific flow or the Legacy flow.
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

Animations must be skippable by the operator after their first essential beat.

## 7. Wheel Categories

### 7.1 Quiz Cacura

After selecting a Quiz card, the participant chooses:

- Franco
- Lustri
- Ambos

The app then presents a multiple-choice or binary question appropriate to that selection.

**Correct answer**

- Reveals the explanation.
- Awards a celebratory title and may announce a physical prize.

**Incorrect answer**

- Reveals the correct answer and explanation.
- Converts the miss into a short “victory alternative” mission.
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
- The vote is stored without nickname and is not linked to the participant-facing results.
- No partial result is shown during the party.
- Aggregates are visible only in the protected results area.

An occasional Superprize may create an in-person “Júri Popular,” but this live result is a separate mission and does not expose the secret Tribunal totals.

### 7.4 Prêmio Instantâneo

The two visible cards contain positive reward announcements such as:

- Shot.
- Alcohol-free equivalent.
- Sticker.
- Small event keepsake.

The app records what it announced but does not track inventory or confirm delivery. The operator may substitute an equivalent reward in person.

## 8. Superprize Modifier

Superprize is not a wheel category. It is a rare modifier applied after a category result.

It may:

- Combine two activities.
- Involve multiple guests.
- Add a physical prize.
- Increase the theatrical reveal.
- Extend the expected duration to 3–5 minutes.

A Superprize never removes consent protections or forces media/alcohol participation.

## 9. Desafio Legado

### 9.1 Invariant

There is always exactly one active Legacy challenge.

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
2. The participant chooses from three safe system suggestions, requests another set, or writes a custom challenge.
3. A system suggestion can be accepted immediately.
4. A custom challenge requires operator approval.
5. Approval atomically archives the completed challenge and activates the next one.
6. Rejection returns the participant to suggestions or custom editing; the completed challenge remains active until a valid successor is approved.

The operator can replace an inappropriate or impossible active challenge from the protected console. Replacement and reason are logged.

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
- Quiz questions have a valid subject, answer set, correct answer, and explanation.
- Every alcohol-related mission has a non-alcoholic equivalent.
- Every media mission declares a recipient and operator validation.
- Tribunal options are non-empty and valid for the question.
- Legacy seed and suggestions pass the same safety schema as missions.
- Category weights are positive and normalized by the engine.
- References between content items resolve.

If validation fails, the app stays in operator setup mode and lists specific errors. Invalid content is never used in a live round.

## 12. Data Architecture

### 12.1 Local-first client

The iPad client is an installable PWA and remains fully usable during network loss.

It uses:

- **IndexedDB event journal:** append-only durable interaction records.
- **Materialized session state:** current round, active Legacy, seen-content windows, and aggregate results derived from the journal.
- **Sync outbox:** locally stored events awaiting cloud acknowledgment.
- **Cache/service worker:** static app shell and versioned content package.
- **Storage API:** requests persistent storage and reports whether persistence was granted.

The app must not run in a private-browsing context for the event. Setup includes a storage-write diagnostic and an explicit operator readiness check.

### 12.2 Cloud event collector

The client synchronizes to a write endpoint backed by a durable database.

Contract:

- Accepts batches of versioned event records.
- Uses `eventId` as the idempotency key.
- Treats duplicate event IDs as successful no-ops.
- Returns acknowledged IDs.
- Does not control the local game flow.
- Does not require guest authentication.
- Uses an event-specific installation credential stored only in the operator setup.

Provider selection is an implementation concern; the client depends only on this contract.

### 12.3 Event record

Every durable record contains:

- `eventId`
- `eventVersion`
- `eventType`
- `installationId`
- `partySessionId`
- `occurredAt`
- `contentVersion`
- Optional `roundId`
- Optional nickname, except on Tribunal vote records
- Event-specific payload

Core event types include:

- `round_started`
- `wheel_spun`
- `category_revealed`
- `upgrade_shown`
- `cards_presented`
- `card_selected`
- `quiz_answered`
- `mission_resolved`
- `tribunal_vote_cast`
- `instant_prize_announced`
- `superprize_started`
- `superprize_resolved`
- `legacy_revealed`
- `legacy_refused`
- `legacy_completed`
- `legacy_successor_proposed`
- `legacy_successor_approved`
- `legacy_replaced_by_operator`
- `round_completed`
- `round_abandoned`

### 12.4 Tribunal anonymity

`tribunal_vote_cast` contains a random vote ID, question ID, selected option, content version, and party session ID. It does not contain nickname or participant-facing round ID. Results expose aggregates, not exact vote timestamps or cross-links to other activity.

### 12.5 Synchronization

- Local writes complete before the UI advances past a durable decision.
- Cloud synchronization runs asynchronously.
- Failed batches remain in the outbox and retry with bounded exponential backoff.
- The operator console displays acknowledged and pending event counts.
- Closing or reloading the app does not discard the outbox.
- Cloud acknowledgment never deletes the local journal during the event.

## 13. Operator Console

The console is hidden from the participant flow and protected by an event PIN. The PIN prevents casual access; it is not treated as high-security authentication.

Capabilities:

- Readiness checks: content validity, local storage, persistent-mode status, cloud reachability, and content version.
- View active round and recover or end it.
- Approve or reject custom Legacy challenges.
- Replace the active Legacy challenge with a logged reason.
- View sync status and retry synchronization.
- View secret Tribunal aggregates.
- View quiz, mission, reward, and Legacy histories.
- Export complete JSON.
- Export domain-oriented CSV files.
- Reset event state only after backup confirmation.

## 14. Results and Export

### 14.1 Post-party views

- Tribunal totals by question.
- Quiz answers and accuracy by Franco, Lustri, and Ambos.
- Most frequently selected and refused missions.
- Mission completion and operator-validation counts.
- Full Legacy chain timeline.
- Announced rewards and Superprizes.
- Participation counts, including anonymous rounds and optional nickname summaries.
- Content items that were never shown.

### 14.2 JSON export

Contains:

- Export schema version.
- Content version.
- Full event journal.
- Materialized results.
- Active and historical Legacy state.
- Sync summary.

### 14.3 CSV export

Produces separate files for:

- Rounds.
- Quiz answers.
- Tribunal aggregates.
- Missions.
- Legacy history.
- Announced prizes and Superprizes.

### 14.4 Reset protection

Before destructive reset, the operator must satisfy at least one:

- Confirm that all events are cloud-acknowledged.
- Download a successful JSON export.

The app displays the exact number of pending events and requires a second confirmation.

## 15. Component Boundaries

### 15.1 `ContentCatalog`

**Responsibility:** Load, validate, and query the versioned content package.  
**Inputs:** Structured content document.  
**Outputs:** Validated query interface or explicit validation errors.  
**Does not:** Store runtime state or select random outcomes.

### 15.2 `CascadeEngine`

**Responsibility:** Select a wheel category, prevent excessive repetition, apply upgrades/Superprizes, and generate two visible cards.  
**Inputs:** Validated content, recent-content window, category weights.  
**Outputs:** Immutable round offer.  
**Does not:** Render UI, persist events, or mutate Legacy state.

### 15.3 `RoundStateMachine`

**Responsibility:** Enforce legal transitions from invitation through celebration.  
**Inputs:** Participant actions, immutable round offer, validation results.  
**Outputs:** Current view state and domain commands.  
**Does not:** Choose content or write directly to cloud.

### 15.4 `LegacyChallengeService`

**Responsibility:** Maintain the single-active-Legacy invariant and approve atomic successor changes.  
**Inputs:** Completion validation, system suggestion, custom proposal, operator decision.  
**Outputs:** Active/historical Legacy state and domain events.  
**Does not:** Moderate custom content automatically.

### 15.5 `EventJournal`

**Responsibility:** Append local events, assign IDs, rebuild materialized state, and guarantee local-first durability.  
**Inputs:** Domain events.  
**Outputs:** Durable records and replayed state.  
**Does not:** Decide game behavior.

### 15.6 `SyncOutbox`

**Responsibility:** Batch unsynchronized events, retry safely, and record acknowledgments.  
**Inputs:** Event journal records and cloud responses.  
**Outputs:** Sync status.  
**Does not:** Block ordinary play while offline.

### 15.7 `OperatorConsole`

**Responsibility:** Expose safe operational commands and results behind a PIN.  
**Inputs:** Materialized state and operator actions.  
**Outputs:** Approved domain commands, exports, and diagnostics.  
**Does not:** Bypass durable event logging.

### 15.8 `ExportService`

**Responsibility:** Generate versioned JSON and domain CSV exports from the journal and materialized state.  
**Inputs:** Durable event journal and content version.  
**Outputs:** Downloadable files plus integrity summary.  
**Does not:** Mutate event state.

## 16. Failure Handling

- **Network unavailable:** Continue locally; queue all events; display pending count only in operator UI.
- **Cloud duplicate:** Server acknowledges the existing event ID; no duplicate result.
- **Local write failure:** Do not advance past the affected durable action. Open an operator alert with retry and export options.
- **Reload mid-round:** Rebuild from the event journal and return to the last committed state.
- **Invalid content:** Block live mode and list exact content errors.
- **Inappropriate custom Legacy:** Reject without replacing the active challenge.
- **Impossible active Legacy:** Operator replaces it and supplies a logged reason.
- **Participant refusal:** Return to allowed alternatives without a public penalty.
- **WhatsApp delivery not confirmed:** Keep the mission unresolved or allow operator-authorized refusal.
- **Physical prize unavailable:** Operator substitutes an equivalent; inventory remains out of scope.
- **Animation interruption:** Continue from the next semantic state; animation is never the source of truth.
- **Storage pressure:** Warn the operator, request export, and prevent destructive reset until backup criteria are met.

## 17. Testing and Acceptance Criteria

### 17.1 Unit and domain tests

- Category weighting and repetition window.
- Exactly two visible cards from the selected category.
- Always one active Legacy card.
- Correct atomic Legacy succession.
- Quiz success and failure-to-victory conversion.
- Tribunal vote records exclude nickname and participant round ID.
- Event IDs and cloud deduplication.
- Export materialization from event replay.
- Content schema and cross-reference validation.

### 17.2 State-machine tests

- Every allowed transition for all four categories.
- Refuse Legacy, then select a visible card.
- Complete Legacy, reject one successor, approve another.
- Reload at every durable state.
- Operator emergency end-round.
- Superprize variants.

### 17.3 Offline and recovery tests

- Start online, lose connection, complete multiple rounds, reconnect, and verify exact-once cloud results.
- Close and reopen with pending outbox records.
- Reload mid-round.
- Simulate cloud timeouts, duplicate responses, and partial-batch acknowledgment.
- Generate JSON/CSV while offline.

### 17.4 iPad usability tests

- Portrait and landscape layouts.
- Touch-only use with no hover dependency.
- Readability in bright and dim party lighting.
- All contrast pairs, including every disabled/loading state.
- Reduced-motion flow.
- Animation timing under device load.
- Keyboard entry for nickname and custom challenge.

### 17.5 Event rehearsal

Before the party:

1. Install the PWA on the event iPad.
2. Validate storage persistence and cloud connectivity.
3. Run at least 20 simulated rounds covering every category.
4. Complete at least three Legacy successions.
5. Accumulate and verify Tribunal aggregates.
6. Go offline for several rounds and confirm later synchronization.
7. Export JSON and all CSV files.
8. Reset a test session and confirm backup enforcement.
9. Start the real party session with the configured Legacy seed.

### 17.6 Completion criteria

The product is ready for the event when:

- All content validates.
- All flows pass on the target iPad.
- Offline rounds survive reload and later synchronize exactly once.
- The full event history exports successfully.
- Tribunal results contain no nickname link.
- No white-on-white or otherwise failing contrast state remains.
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

