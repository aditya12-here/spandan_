# Reconnection Reliability — Architecture & Root Cause

## Problem

A live session's real-time feed depends on a WebSocket (socket.io). When a student's or teacher's
network drops briefly, the socket reconnects — but the client must recover its full session state
without a manual page refresh. Two distinct things can break:

1. **The socket never reconnects at all** (hard failure, stuck on "Reconnecting...").
2. **The socket reconnects but silently misses live state** pushed while it was offline
   (soft failure — a launched poll, its countdown, and the student's submission state).

## Root Cause

The client connects at `/spandan/socket.io` (`frontend/src/stores/socketStore.js:24`) but the
backend Socket.IO server was created with the **default** path `/socket.io`
(`backend/src/index.js:58`). Every handshake therefore 404'd:

```
GET /spandan/socket.io/?EIO=4&transport=polling  →  404 (server serves /socket.io only)
GET /socket.io/?EIO=4&transport=polling          →  200
```

The dev proxy (`frontend/vite.config.js`) also only forwarded `/socket.io`, so the browser's
`/spandan/socket.io` request never even reached the backend. Result: `isConnected` never became
true, no events ever fired, and the UI sat on "Reconnecting..." forever — for BOTH teachers and
students. This is the hard failure that made everything else unreachable.

The soft failure is separate: even with a working socket, a question pushed *while* a student was
briefly offline is missed. The old `handleReconnect` only re-fetched past responses; it did not
recover the active poll, its remaining countdown, or the already-submitted state.

## Connection / Reconnect Lifecycle (after this fix)

### Connect
1. `App.jsx` → `socketStore.connect(token)` opens `io(SOCKET_URL, { path: '/spandan/socket.io', auth: { token } })`.
2. Server middleware (`io.use`) verifies the handshake JWT and sets `socket.data.userId/role`.
3. Client `connect` handler emits `authenticate` then, if a room was joined before, re-emits
   `room:join` for the persisted `joinedRoom` — restoring membership/subscriptions automatically.
4. `room:joined` re-populates `currentRoom`/`participants` in the store; `RoomDetailPage` uses it
   to restore the teacher's participant badge.

### Disconnect
- `socket.on('disconnect')` clears `isConnected`/`currentRoom` (socket.io client auto-reconnects
  with backoff). `joinedRoom` is deliberately kept so step 3 can rejoin.

### Reconnect (student)
- Socket reconnects → store re-authenticates + re-joins the room (steps above).
- `StudentRoomPage` listens to socket `connect` and runs `fetchSessionState()`:
  1. `GET /api/rooms/:code/active-question` — the currently-live poll, if any.
  2. `GET /api/responses/room/:id/student/:id` — the student's past responses.
  - If a poll is live: restore it with the **correct remaining time** (recomputed from
    `launchedAt`) and, if already answered, restore the submitted/selected state.
  - `fetchSessionState()` also runs once when the room first loads (page refresh mid-poll, where
    the socket is already connected and no `connect` event will fire again).

### Reconnect (teacher)
- No extra client code needed: socket listeners are registered on the persistent socket object and
  survive reconnects, the store re-emits `room:join`, and live `counts:updated` broadcasts resume
  (throttled). The path fix alone restores the teacher.

## Changes

### Root cause — make the socket connectable at all
- `backend/src/index.js` — `new Server(httpServer, { path: '/spandan/socket.io', ... })`. Matches
  the client (`socketStore.js`) and the production static server (`server.js`), which forwards
  `BASE_PATH/socket.io/*` path-preserved.
- `frontend/vite.config.js` — added a `/spandan/socket.io` dev proxy (`ws: true`) to
  `http://localhost:3001`, mirroring production forwarding.

### Live-state tracking for reconnect recovery
- `backend/src/models/Question.js` — added `launchedAt` (Date), set the instant a question is
  pushed to the room.
- `backend/src/index.js` — the `question:start` and `new_question` socket handlers now stamp
  `launchedAt` on the Question document and include it in the broadcast payload (so countdowns are
  accurate even for slightly-late delivery).
- `backend/src/routes/rooms.js` — `GET /api/rooms/:roomCode/active-question` (authenticated):
  returns the most recently launched question if it is still within its `timeToAnswer` window,
  else `{ active: false }`. This is the single server-authoritative "what is live right now".

### Client recovery
- `frontend/src/pages/StudentRoomPage.jsx` — replaced the old `handleReconnect` (past-responses
  only) with `fetchSessionState()` (active poll + responses + accurate countdown + submitted-state
  restore); added an initial sync effect on room load; made `new_question`/`question:started`
  countdowns launchedAt-aware.

## Verified

- Handshake now returns **200** on `/spandan/socket.io` both directly (`:3001`) and through the
  Vite proxy (`:5173`); the default path 404s.
- Scripted E2E (teacher + student sockets on `/spandan/socket.io`, `new_question` broadcast,
  `launchedAt` stamping, `active-question` returning the live poll with correct `remainingMs`, and
  `active:false` after the window) — all checks pass.
- Backend suite (72) and frontend suite (52) pass; `vite build` passes.
- Evaluation Profiles and all existing teacher/student workflows are untouched.

## Manual validation

1. Start backend (`npm run dev`) + frontend (`npm run dev`).
2. Open the room as teacher and a student tab; confirm both connect (no "Reconnecting...").
3. Launch a poll; in the student tab, disable Wi-Fi (or DevTools → Network → Offline) for ~10s,
   then restore. The student should see the active poll and its (reduced) countdown immediately,
   with no refresh.
4. Reconnect while a poll has already been answered: the student returns to the "Answer
   Submitted" state.
5. Repeat the drop/reconnect on the teacher side: participant count and live answer counts
   recover without refresh.
