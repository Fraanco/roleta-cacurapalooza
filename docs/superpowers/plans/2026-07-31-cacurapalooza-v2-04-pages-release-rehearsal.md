# Cacurapalooza v2 Phase 4: GitHub Pages Release and iPad Rehearsal

**Prerequisite:** Phase 3 checkpoint is green and the working tree is clean.

**Approved specification:** `docs/superpowers/specs/2026-07-31-cacurapalooza-webapp-design-v2.md`

**Goal:** Produce an event-content-approved, immutable static application archive behind a small GitHub Pages launcher; prove repository-subpath and nested PWA behavior against the exact deployable artifact; publish only after all gates pass; and complete a recorded rehearsal on the actual event iPad.

**Architecture:** The Pages root contains only the launcher, its assets/worker, and `current-build.json`. Every full application is built directly under `/builds/{appBuildId}/` and retained byte-for-byte in an append-only orphan `pages-builds` branch. The launcher worker owns the repository root but declines `/builds/**`; each build worker owns only its more-specific build subtree. The frozen launcher IndexedDB schema remains `cacurapalooza-launcher-v1`.

**Release authority:** Creating/pushing `pages-builds`, enabling or deploying Pages, and publishing the public URL are external mutations. During execution, stop immediately before the first push/deploy and obtain the user's explicit authorization and confirmed GitHub repository identity. Local build/test work does not require that approval.

---

## Chunk 1: Build a production-worthy immutable artifact

### Task 1: Replace development content with the reviewed event bundle

**Files:**
- Modify: `packages/content/src/party-content.json`
- Modify: `packages/content/src/validateContent.ts`
- Modify: `packages/content/src/validateContent.test.ts`
- Create: `packages/content/src/readinessDigest.ts`
- Test: `packages/content/src/readinessDigest.test.ts`
- Create: `docs/event-content-review.md`
- Create: `scripts/verify-event-content.mjs`
- Modify: `package.json`

- [ ] **Step 1: Inventory all author-required content without inventing facts**

List every Franco/Lustri objective question and correct answer, Ambos prompt/options, Mission, Prize/equivalent, Superprize modifier, WhatsApp recipient label, consent/safety alternative, first Legacy seed, system Legacy suggestions, and event PIN digest source. Mark each item with a stable ID and reviewer decision in `docs/event-content-review.md`.

If any real biographical fact, answer, recipient, safety alternative, or event decision is unavailable, stop this task and request it from the user. Do not promote a synthetic placeholder merely to make the release gate pass.

- [ ] **Step 2: Write failing production-readiness tests**

Require `contentStatus:"event"`, exact event/schema version, deterministic canonical readiness digest, minimum pool sizes/recent-window viability, resolvable IDs, equal-tier alcohol-free alternatives, media recipient/consent/validation fields, valid weights/probabilities, safe Legacy data, no test fixture IDs, no placeholder markers, and no Tribunal/Júri or “Tudo que o Sol Toca” artifact.

- [ ] **Step 3: Run and verify failure**

```bash
npm test --workspace @cacurapalooza/content -- validateContent readinessDigest
npm run verify:event-content
```

Expected: FAIL until every authored item is explicitly approved and the bundle is marked `event`.

- [ ] **Step 4: Enter only reviewed content and freeze its digest**

The review document records the exact digest and approval date. Public static delivery means questions, answers, PIN digest, and assets are inspectable; repeat that accepted exposure in the document.

- [ ] **Step 5: Run and commit**

```bash
npm test --workspace @cacurapalooza/content -- validateContent readinessDigest
npm run verify:event-content
git add packages/content docs/event-content-review.md scripts/verify-event-content.mjs package.json
git commit -m "content: approve cacurapalooza event bundle"
```

### Task 2: Derive and build one deterministic immutable app ID

**Files:**
- Create: `scripts/release/derive-build-id.mjs`
- Test: `scripts/release/derive-build-id.test.mjs`
- Create: `scripts/release/create-build-manifest.mjs`
- Test: `scripts/release/create-build-manifest.test.mjs`
- Create: `scripts/release/create-manifest-checksum.mjs`
- Create: `scripts/release/build-immutable.mjs`
- Create: `scripts/release/verify-immutable-build.mjs`
- Test: `scripts/release/verify-immutable-build.test.mjs`
- Modify: `apps/web/vite.config.ts`
- Modify: `apps/web/src/config/buildIdentity.ts`
- Modify: `apps/web/src/pwa/registerServiceWorker.ts`
- Modify: `apps/web/src/sw.ts`
- Modify: `apps/web/public/manifest.webmanifest`
- Modify: `apps/web/package.json`
- Modify: `package.json`

- [ ] **Step 1: Write failing identity/path tests**

Derive one lowercase, path-safe `appBuildId` from exact source commit, event schema version, and validated content readiness digest. The same inputs produce the same ID; any input change changes it. Reject dirty/unresolved source identity for a release build. Assert Vite base, manifest start/scope, asset URLs, worker URL/scope, runtime database name, displayed build ID, and backup build pin all use exactly `/roleta-cacurapalooza/builds/{appBuildId}/` or `cacurapalooza-runtime-{appBuildId}` as applicable.

- [ ] **Step 2: Write failing immutable-manifest tests**

Build directly into a clean candidate `builds/{appBuildId}/` directory. `build-manifest.json` records only deterministic values from immutable inputs: format version, build ID, commit and commit timestamp, event schema, content digest, base path, and sorted uppercase SHA-256/byte size for every emitted payload file. It excludes itself and `build-manifest.sha256`; that sidecar contains only the uppercase SHA-256 of the exact manifest bytes, giving every retained build a self-contained, non-circular integrity anchor. No wall-clock/run metadata enters the build directory. Reject missing/extra files beyond those two declared control files, checksum drift, absolute-root assets, external application-data URLs, secrets/credentials, development fixtures, source maps unless explicitly approved, and content not marked `event`.

- [ ] **Step 3: Run and verify failure**

```bash
node --test scripts/release/derive-build-id.test.mjs scripts/release/create-build-manifest.test.mjs scripts/release/verify-immutable-build.test.mjs
npm run release:build-immutable
```

Expected: FAIL because deterministic archive tooling/base configuration is absent.

- [ ] **Step 4: Implement the immutable build pipeline**

Pass `VITE_APP_BUILD_ID`, repository mount, build base, event schema, and content digest at compile time from one release descriptor. Do not copy or rebase a root build after compilation. The build worker is emitted inside its build subtree and registers with that exact scope only.

- [ ] **Step 5: Run deterministic unit tests and commit the implementation**

```bash
node --test scripts/release/derive-build-id.test.mjs scripts/release/create-build-manifest.test.mjs scripts/release/verify-immutable-build.test.mjs
git add scripts/release apps/web/vite.config.ts apps/web/src/config apps/web/src/pwa apps/web/src/sw.ts apps/web/public/manifest.webmanifest apps/web/package.json package.json
git commit -m "build: produce immutable pages application"
```

- [ ] **Step 6: Build and verify from the now-clean exact commit**

```bash
git status --short
npm run release:build-immutable
npm run release:verify-immutable
git status --short
```

Expected: both status checks are empty, the artifact identifies the just-created Task-2 commit, and a second build from that same commit is byte-identical. If the same ID already exists in a verified archive, reuse those archived bytes as authoritative rather than replacing them with newly emitted bytes.

### Task 3: Build the mount-relative launcher and scope-safe service worker

**Files:**
- Create: `apps/launcher/package.json`
- Create: `apps/launcher/tsconfig.json`
- Create: `apps/launcher/vite.config.ts`
- Create: `apps/launcher/index.html`
- Create: `apps/launcher/src/main.ts`
- Create: `apps/launcher/src/resolveLaunchTarget.ts`
- Test: `apps/launcher/src/resolveLaunchTarget.test.ts`
- Create: `apps/launcher/src/verifyBuildManifest.ts`
- Test: `apps/launcher/src/verifyBuildManifest.test.ts`
- Create: `apps/launcher/src/LauncherRegistryReader.ts`
- Test: `apps/launcher/src/LauncherRegistryReader.test.ts`
- Create: `apps/launcher/src/sw.ts`
- Test: `apps/launcher/src/sw.test.ts`
- Create: `apps/launcher/public/manifest.webmanifest`
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Write failing routing/manifest tests**

Resolve an active/open/restored session's pinned `appBuildId` from `cacurapalooza-launcher-v1`; otherwise use verified `current-build.json`. For every target, fetch `/builds/{id}/build-manifest.sha256` and `build-manifest.json`, validate the sidecar format, and SHA-256 verify the exact manifest bytes before navigation. For current, also require its checksum to equal the duplicate anchor in `current-build.json`; old/restored pinned builds remain verifiable from their own sidecar after current changes. Use repository-mount-relative URLs and hash/state-safe app routing. Missing/corrupt pinned build blocks all writes, preserves the pointer, and shows recovery/build-ID instructions; it never silently opens current.

- [ ] **Step 2: Write failing worker-scope tests**

Launcher scope is exactly `/roleta-cacurapalooza/`. Its fetch and navigation handlers detect `/roleta-cacurapalooza/builds/` and do not call `respondWith`, cache, redirect, or fallback for those requests. It precaches only launcher/current-pointer assets. Verify a build worker at `/builds/{id}/sw.js` declares the more-specific scope and cannot serve launcher or another build.

- [ ] **Step 3: Run and verify failure**

Run: `npm test --workspace @cacurapalooza/launcher`

Expected: FAIL because the standalone launcher does not exist.

- [ ] **Step 4: Implement launcher and frozen registry compatibility**

The launcher may read only the Phase-1 schema-v1 registry shape and versioned handoff values. It never opens a build runtime database, upgrades the registry, or writes gameplay data. Keep its error/recovery shell offline-capable and accessible.

- [ ] **Step 5: Run and commit**

```bash
npm test --workspace @cacurapalooza/launcher
npm run build --workspace @cacurapalooza/launcher
git add apps/launcher package.json package-lock.json
git commit -m "feat: add pages build launcher"
```

---

## Chunk 2: Preserve, deploy, and prove the exact site

### Task 4: Assemble and verify the append-only Pages archive

**Files:**
- Create: `scripts/release/verify-build-archive.mjs`
- Test: `scripts/release/verify-build-archive.test.mjs`
- Create: `scripts/release/append-build-archive.mjs`
- Test: `scripts/release/append-build-archive.test.mjs`
- Create: `scripts/release/assemble-pages-artifact.mjs`
- Test: `scripts/release/assemble-pages-artifact.test.mjs`
- Create: `scripts/release/verify-pages-artifact.mjs`
- Test: `scripts/release/verify-pages-artifact.test.mjs`
- Create: `docs/release/archive-policy.md`
- Modify: `package.json`

- [ ] **Step 1: Write failing archive safety tests**

Use temporary fixture directories. Accept only a missing build prefix or an existing byte-identical prefix with a valid manifest (retry case). Reject overwrite, any retained checksum drift, missing referenced build, symlink/path traversal, unsupported migration without retained source archive, duplicate/conflicting build ID, and any archive mutation outside the new prefix. The normal release path has no deletion operation.

- [ ] **Step 2: Write failing candidate-artifact tests**

Assemble root launcher + `current-build.json` + every retained immutable build. Update the pointer only in the candidate artifact and include build ID plus the same manifest checksum stored in that build's sidecar. Verify every retained sidecar→manifest→payload chain independently, including old pinned builds after current changes. Reject totals above 800 MB, root/full-app leakage, missing files, bad checksums, wrong repository base, wrong worker scopes, and any runtime-data file. Verify the prior deployed archive fixture remains byte-identical.

- [ ] **Step 3: Run and verify failure**

```bash
node --test scripts/release/verify-build-archive.test.mjs scripts/release/append-build-archive.test.mjs scripts/release/assemble-pages-artifact.test.mjs scripts/release/verify-pages-artifact.test.mjs
```

Expected: FAIL because archive assembly is absent.

- [ ] **Step 4: Implement pure filesystem release scripts**

Scripts receive explicit resolved input/output directories and refuse workspace root, home, drive root, unresolved variables, and in-place source mutation. Re-running against an identical archived build verifies/reuses it; no script replaces released bytes.

- [ ] **Step 5: Run and commit**

```bash
node --test scripts/release/verify-build-archive.test.mjs scripts/release/append-build-archive.test.mjs scripts/release/assemble-pages-artifact.test.mjs scripts/release/verify-pages-artifact.test.mjs
git add scripts/release docs/release/archive-policy.md package.json
git commit -m "build: assemble append-only pages archive"
```

### Task 5: Test multiple immutable builds at the exact Pages mount

**Files:**
- Create: `apps/web/e2e/pages-launcher.spec.ts`
- Create: `apps/web/e2e/pages-multi-build.spec.ts`
- Create: `apps/web/e2e/pages-offline-scopes.spec.ts`
- Create: `apps/web/e2e/pages-import-handoff.spec.ts`
- Create: `apps/web/e2e/fixtures/pagesSite.ts`
- Create: `scripts/release/serve-pages-artifact.mjs`
- Modify: `apps/web/playwright.config.ts`
- Modify: `package.json`

- [ ] **Step 1: Create deterministic old/new artifact fixtures**

Compile two fixture artifacts with different real build IDs/content digests and the same frozen launcher schema. Assemble both retained subtrees while `current-build.json` points to new. Seed sessions and imports only through public repositories/coordinators; never change a compiled `appBuildId` at runtime or write raw Dexie rows.

- [ ] **Step 2: Write failing exact-mount journeys**

At `/roleta-cacurapalooza/`, prove: first/new session enters new; existing old session enters old; restored old backup creates handoff and enters old; old open session remains old after launcher/current-pointer update; missing/corrupt pinned build blocks writes; hashes/routes refresh without server rewrite; reported build/content IDs match manifests.

- [ ] **Step 3: Write failing service-worker/offline journeys**

Install launcher and both build workers, assert registrations/scopes and most-specific controller, then go offline and cold-reload launcher/current build/old pinned build. Assert launcher never intercepts `/builds/**`, each build cannot serve another scope, and current-pointer change does not strand cached old sessions.

- [ ] **Step 4: Run both iPad projects and verify failure**

```bash
npm run release:test-site
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit-portrait pages-launcher pages-multi-build pages-offline-scopes pages-import-handoff
npm run e2e --workspace @cacurapalooza/web -- --project=ipad-webkit-landscape pages-launcher pages-multi-build pages-offline-scopes pages-import-handoff
```

Expected: FAIL until exact artifact serving/routing/scope behavior is integrated.

- [ ] **Step 5: Implement evidenced fixes and rerun**

Do not weaken manifest, archive, offline, or build-pinning assertions to accommodate a browser shortcut.

- [ ] **Step 6: Commit**

```bash
git add apps/web/e2e apps/web/playwright.config.ts scripts/release/serve-pages-artifact.mjs package.json
git commit -m "test: verify pages launcher and build scopes"
```

### Task 6: Add the gated GitHub Pages Actions release

**Files:**
- Create: `.github/workflows/pages-release.yml`
- Create: `scripts/release/verify-static-secrets.mjs`
- Test: `scripts/release/verify-static-secrets.test.mjs`
- Create: `docs/release/github-pages-runbook.md`
- Modify: `package.json`

- [ ] **Step 1: Write failing workflow/static-policy tests**

Parse the workflow and require exact-commit checkout, locked `npm ci`, lint, typecheck, all tests, event-content gate, immutable production build, static-secret scan, bundle guard, both iPad WebKit projects, exact-artifact E2E, archive verification, and only then deployment. Require official GitHub Pages configure/upload/deploy actions pinned to reviewed immutable commits at implementation time, minimal `contents:write`, `pages:write`, and `id-token:write` permissions, `github-pages` environment, and release concurrency with `cancel-in-progress:false`.

- [ ] **Step 2: Specify append-only branch behavior**

The job reads the orphan `pages-builds` release branch into a separate explicit directory, verifies every retained sidecar/manifest/payload chain, and appends the candidate prefix. A missing branch is initialized with no project history. Existing non-identical prefix fails; identical valid prefix is a permitted rerun. Because all archived bytes are deterministic, a same-commit rebuild must match; when the ID already exists, the verified archived directory is the authoritative input to candidate assembly. Push the archive commit before candidate assembly/deploy. If Pages deployment fails, the last deployed root pointer stays live; rerun reuses only byte-identical archived content.

- [ ] **Step 3: Enforce public/static safety**

Fail on server URLs, private keys, access/write tokens, common credential assignments, source/runtime exports, synthetic fixtures, development content, or artifacts above limits. Allowlist only reviewed public build metadata. The runbook states that authored content and PIN digest are public while runtime votes, nicknames, scores, and backups are never packaged.

- [ ] **Step 4: Run local workflow-policy tests**

```bash
node --test scripts/release/verify-static-secrets.test.mjs
npm run release:verify-workflow
npm run release:dry-run
```

Expected before implementation: FAIL. After implementation: all commands exit 0 and no remote branch/site is changed.

- [ ] **Step 5: Commit the workflow without deploying**

```bash
git add .github/workflows/pages-release.yml scripts/release/verify-static-secrets.mjs scripts/release/verify-static-secrets.test.mjs docs/release/github-pages-runbook.md package.json
git commit -m "ci: add append-only pages release"
```

- [ ] **Step 6: Obtain explicit publication authorization, then release**

Confirm repository owner/name, default branch, Pages environment, public URL, and permission to create/push `pages-builds` and trigger deployment. After authorization, push the reviewed commits/workflow, observe every required check, and record the exact workflow run URL, source commit, `appBuildId`, content digest, manifest checksum, archive commit, and published URL. Do not deploy from a local uncommitted artifact.

### Task 7: Complete and record the physical iPad rehearsal

**Files:**
- Create: `docs/rehearsals/cacurapalooza-ipad-acceptance.md`
- Create: `docs/rehearsals/cacurapalooza-event-start-checklist.md`

- [ ] **Step 1: Prepare evidence fields before touching the device**

Record iPad model/iPadOS, Safari/PWA install mode, network conditions, source commit, launcher/build/content IDs, public URL, timestamps, operator, failures, fixes, and final pass/fail. Acceptance requires at least iPad 8th generation or another A12-or-newer device running iPadOS/Safari 17 or newer; record a blocking failure if the target is below that baseline. Never record the clear PIN, guest nicknames, votes, or backup contents in the repository.

- [ ] **Step 2: Install and validate infrastructure on the actual event iPad**

Open the public URL once online, install the PWA, confirm repository-subpath assets, launcher and immutable IDs, request/check persistent storage, reload online/offline in portrait and landscape, exercise a second tab/read-only takeover path, and confirm an older pinned session survives a newer launcher/current pointer.

- [ ] **Step 3: Run the full event rehearsal**

Complete at least 20 participations across all categories and every sole-category mode; objective correct/wrong/desist/long-cycle paths; Ambos 100% first vote, tie, majority, minority exact copy, five-first-vote cap, named cumulative score; both Surprise checkpoints/non-consecutive rule; all refusal/Superprize paths; at least three Legacy successions; emergency recovery; bright/dim, reduced motion, keyboard, touch, Skip, timings, cached start ≤3 seconds, acknowledgment ≤100 ms p95, and no more than five consecutive frames below 30 fps.

- [ ] **Step 4: Prove external backup and lifecycle on-device**

Generate by ten settled rounds, save to Files/iCloud, choose that external file for verification, match checksum/projections, export/inspect every CSV, close rehearsal, generate/verify its final backup, restore read-only, and purge only with final proof. Simulate/document that any records after the last external file would be lost if browser/device storage disappeared.

Have a rehearsal operator who did not implement the app complete ordinary rounds, category changes, generation, external save, file reselection, verification, and recovery using only the product/runbook and no developer tools or developer intervention. Record observed errors, assistance requested, elapsed time, and an explicit pass/fail; acceptance requires an unaided pass after any fixes/retest.

- [ ] **Step 5: Resolve failures and repeat affected suites**

Any code/content change creates a new immutable `appBuildId` and repeats archive/deploy/exact-artifact tests plus the affected physical checks. Do not edit a released build directory.

- [ ] **Step 6: Start the real party session**

Only after every acceptance item passes: select the intended enabled categories, confirm the reviewed first Legacy challenge, start a fresh real session, immediately generate its initial JSON backup, save it externally, reselect it for verification, and record only checksum/build/session metadata in the private operator handoff—not guest data in the repository.

- [ ] **Step 7: Commit non-sensitive rehearsal evidence**

```bash
git add docs/rehearsals/cacurapalooza-ipad-acceptance.md docs/rehearsals/cacurapalooza-event-start-checklist.md
git commit -m "docs: record cacurapalooza ipad acceptance"
```

### Phase 4 completion checkpoint

- [ ] Event content is explicitly reviewed, `contentStatus:"event"`, digest-frozen, and contains no Tribunal/Júri, forbidden phrase, or placeholder fixture.
- [ ] Root lint/typecheck/unit/build/bundle/content/secret/archive gates pass from the exact release commit.
- [ ] Both Playwright iPad projects pass against the exact assembled repository-subpath artifact with two retained builds.
- [ ] Archive rejects overwrite, drift, missing references, unsafe paths, unsupported migration, and totals above 800 MB.
- [ ] The published launcher/current pointer/build manifests report the recorded IDs and checksums.
- [ ] Old pinned and restored sessions still launch/offline-reload their retained immutable build after a new release.
- [ ] Runtime votes, scores, nicknames, history, receipts, and backups are absent from the published artifact.
- [ ] The physical iPad rehearsal is fully recorded and passing, including performance/accessibility/offline/backup/lifecycle checks.
- [ ] The real session starts only after acceptance and has an externally saved, re-imported, verified initial backup.
- [ ] The release workflow contains no build-retirement/delete path.
