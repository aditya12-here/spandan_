# Drift Notice — Pre-Implementation Sync

## Drift 1: `ProgressBar` component does not exist
- **context.md §1.5** claims `ProgressBar` at `@/core/design-system/components/ProgressBar`
- **Actual:** `core/design-system/components/` has no `ProgressBar.tsx`
- **Resolution:** Use a styled `<div>` with Tailwind width/color transitions in `CountdownTimer.tsx`

## Drift 2: `RadioButton` component does not exist
- **context.md §1.5** claims `RadioButton` at `@/core/design-system/components/RadioButton`
- **Actual:** `core/design-system/components/` has no `RadioButton.tsx`
- **Resolution:** Use native `<input type="radio">` styled with Tailwind in `AnswerOption.tsx`

## Drift 3: `eventRegistry.ts` already has `userQueue()` and `topicDest()` helpers
- **context.md §D-2** says to extend event registry
- **Actual:** file already exists with helpers. Add `LiveSessionEvents` alongside existing
- **Resolution:** Use existing helper functions in hook implementations

## Drift 4: `useStompTopic` returns `{ lastMessage, receivedAt, connection }`
- **context.md §5.3** describes multi-topic subscriptions
- **Resolution:** Use low-level `subscribe` from `core/websocket/index.ts` for multi-topic orchestration; use `useStompTopic` for single-topic cases

## Drift 5: `queryKeys` already has `polling.sessions.currentQuestion(sessionId)`
- **Resolution:** Reuse existing query key; add live-session-specific keys if needed

## Drift 6: Route registry already wired
- **Resolution:** Only change the lazy import path from `@/modules/student/pages/LiveSession` to `@/modules/student-live-session/StudentLiveSession`
