# Wheel Rarity and Content Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a real fixed-result wheel spin, make Shot a 5% prize, and simplify prize delivery.

**Architecture:** Keep the existing React flow and one-snapshot persistence. Extend the wheel transient state with a spinning phase that already contains the fixed draw, then reveal it automatically after approximately 2.5 seconds or immediately when the shared spectacle sequence is skipped.

**Tech Stack:** React, TypeScript, Vitest, CSS animations.

---

## Chunk 1: One small behavioral change

### Task 1: Weighted spin and single Shot prize

**Files:**
- Modify: `src/game/draw.ts`
- Modify: `src/game/draw.test.ts`
- Modify: `src/app/usePartyFlow.ts`
- Modify: `src/app/usePartyFlow.test.tsx`
- Modify: `src/app/App.tsx`
- Modify: `src/app/screens/WheelScreen.tsx`
- Modify: `src/app/screens/PrizeScreen.tsx`
- Modify: `src/content/eventContent.ts`
- Modify: `src/styles/animations.css`

- [ ] Add focused failing tests for the 5% boundary and fixed spinning result.
- [ ] Implement weighted category selection with the approved disabled-category behavior.
- [ ] Add the approximately 2.5-second transient spinning phase and reveal callback; Skip must keep the fixed result.
- [ ] Replace prize choices with the direct Shot screen and delivery copy; render no prize card.
- [ ] Run the focused tests, build, and one manual smoke test.
- [ ] Commit as `fix: add real wheel spin and rare shot`.
