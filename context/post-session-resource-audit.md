# Post-Session Resource Audit

Read-only architectural audit of the existing repository. This document records what currently
exists. It contains no proposals and no code.

## 1. Current Architecture

The application has **no general "post-session learning resources" module** (no library of
teacher-uploaded materials, no per-session resource store, no resource distribution pipeline).

The **only** post-session learning-support capability is the **Question Intervention** feature.
It is a two-step, per-question follow-up flow that runs on the post-session results page:

- **Stage 1 (ASK):** after a room has ended, the teacher publishes an intervention for a single
  question, offering the class a choice of help types (`need_notes`, `need_question_explanation`,
  `need_topic_again`) plus a response deadline (absolute date or relative hours, 1 min–30 days).
- **Student response:** students pick one of the offered types before the deadline.
- **Stage 2 (DELIVER):** the teacher reviews per-type response counts (analytics) and sends the
  actual support content — **text and/or a URL** — to the room. Delivery starts a fresh **3-day
  content-retention window**.
- **Student access:** students see the delivered content as cards on the results page, can respond,
  "download" it (a client-generated `.txt` file), or dismiss the card locally.

### Relationship of interventions to live sessions

- Interventions are **strictly post-session**: every write endpoint rejects requests until
  `Room.endedAt` is set (`POST /`, `PUT /room/:roomId/threshold`, `GET /room/:roomId/flagged`).
- They are **question-scoped**, not session-scoped: an intervention links to a `Question`
  (which links to a `Room`), so the same room produces as many independent interventions as there
  are flagged questions.
- Interventions are **not** linked to students in bulk; per-student state lives in
  `InterventionResponse`.

### Uploaded files

- **There are no file uploads anywhere in the repository.** No `multer`, no storage driver, no
  attachments, no PDF/upload handling. Intervention content is stored as plain `{ text, url }`
  strings. "Download" is a browser-side export of that text to a `.txt` file; nothing is uploaded.

## 2. Existing Implementation

### Backend

- `backend/src/routes/interventions.js` — full REST module (authenticated):
  - `GET /api/interventions/config` — global threshold + defaults + `contentRetentionDays` (3).
  - `PUT /api/interventions/room/:roomId/threshold` — teacher (owner) sets per-room accuracy
    threshold (only after room ends). Stored on `Room.settings.interventionThreshold`.
  - `GET /api/interventions/room/:roomId/flagged` — teacher: per-question accuracy vs. threshold,
    flagged boolean for every approved question (ended rooms only).
  - `POST /api/interventions` — publish the ASK (Stage 1): questionId, optional offeredTypes,
    deadline (mode + value). One intervention per (question, teacher); re-publishing resets it.
  - `POST /api/interventions/:id/deliver` — send content (Stage 2): text and/or url, optional type.
    Sets `status='content_sent'`, resets `contentExpiresAt` to +3 days.
  - `GET /api/interventions/room/:roomId` — student/teacher list; for students, expired content is
    hidden via `isContentVisible()`.
  - `GET /api/interventions/question/:questionId` — single-question variant.
  - `POST /api/interventions/:id/respond` — student picks a type (deadline-gated, membership-gated).
  - `POST /api/interventions/:id/save` — student records a save (`savedAt`) — historically extended
    visibility; per the current code comment, "save" now means a client-side file download and no
    longer extends server visibility.
  - `GET /api/interventions/:id/analytics` — teacher: per-type response counts, top type.
- `frontend/src/services/interventionService.js` — client for every endpoint above.
- No dedicated backend *service* file for interventions (logic is inline in the route); no worker,
  no scheduler.

### Frontend surface

- `frontend/src/pages/RoomResultsPage.jsx` — the **only** page exposing interventions (both roles):
  - Teacher: threshold editor, flagged-question badges, "Add Intervention" (ASK) publisher modal,
    DELIVER modal (pre-filled from analytics), analytics, per-intervention cache in component state.
  - Student: intervention cards, respond buttons, download (client `.txt`), dismiss (persisted in
    `localStorage` under `removedInterventionIds`).
- No dedicated resource page, component, hook, or store exists. No notification UI/flow.

## 3. Existing Entities

- **QuestionIntervention** (`backend/src/models/QuestionIntervention.js`) — per-question post-session
  follow-up. Fields: `questionId`, `roomId`, `teacherId`, `status` (`asked`/`content_sent`),
  `offeredTypes`, `type` (chosen help kind), `content { text, url }`, `deadlineAt`, `contentExpiresAt`.
  TTL index on `contentExpiresAt` (`expireAfterSeconds: 0`); compound index `{questionId, teacherId}`.
- **InterventionResponse** (`backend/src/models/InterventionResponse.js`) — per (intervention,
  student) row: `interventionId`, `studentId`, `selectedType`, `savedAt`. Unique index
  `{interventionId, studentId}`; index `{interventionId, selectedType}`.
- **Transcript** (`backend/src/models/Transcript.js`) — live-session transcripts (`roomId`,
  `segmentIndex`, `source` audio|paste, `teacherId`, `text`, `duration`, `wordCount`). Persisted,
  indexed by `{roomId, segmentIndex}`; readable by room members via API but **no frontend UI reads
  them back**.
- No `Resource`, `Upload`, `Attachment`, `LearningMaterial`, `Document`, or `Notification` entity.

## 4. Existing APIs

All under `/api` (Express routers in `backend/src/routes/`), JWT-authenticated:

- Interventions (listed above).
- `GET /api/transcripts/room/:roomId` and `GET /api/transcripts/:roomId/:segmentIndex` — teacher or
  room member; transcripts remain readable after a room ends (no expiry).
- General room/results APIs used by the post-session page:
  - `GET /api/rooms/:id`
  - `GET /api/responses/room/:roomId/student/:studentId`
  - `GET /api/responses/leaderboard/:roomId`
  - `GET /api/responses/stats/room/:roomId`
  - `GET /api/questions?roomId=`
- Auth/email APIs only for password reset and welcome emails — **no notification APIs** for
  resources or interventions.

## 5. Existing Frontend Modules

- `pages/RoomResultsPage.jsx` — post-session results + intervention UI (both roles).
- `services/interventionService.js` — intervention API client.
- `services/transcriptService.js` — transcript API client (write + read functions exist; read
  functions are unused by any page).
- `stores/roomStore.js`, `stores/authStore.js`, `stores/socketStore.js` — auth/room/socket only;
  **no resource/intervention store**.
- No resource/intervention-specific components, hooks, or routes beyond the results page.

## 6. Existing Database Models

MongoDB (Mongoose), collections implied by the models in `backend/src/models/`:

- `users`, `rooms`, `questions`, `responses`, `roommembers`, `transcripts`,
  `passwordresettokens`, `questioninterventions`, `interventionresponses`.

No collection for uploaded files, general resources, or notifications.

## 7. Existing Cache Usage

- **Redis** (`backend/src/config/redis.js`) is **optional** — enabled only when `REDIS_URL` is set
  and reachable; otherwise single-instance in-memory fallback. Used for:
  - Socket.IO multi-instance adapter.
  - Shared rate-limit stores (`rl:*`).
  - Results snapshot cache (`resultsSnapshot.js`): `results:lb:<roomId>`,
    `results:students:<roomId>`, `results:stats:<roomId>` with a **10-minute TTL**, single-flight
    build lock. Only for **ended** rooms; pre-warmed at room end.
  - Live broadcast coordination + rank cache: `live:cnt:*`, `live:lb:*`, `live:ranks:*`.
- **In-memory (non-Redis) caches:**
  - `roomLive` Map in `backend/src/index.js` (live count/leaderboard timers, per-student rank).
  - `memberCache` and `questionCache` in `backend/src/routes/responses.js` (60s / 30s TTL).
  - `userCache` in `backend/src/middleware/auth.js`.
  - Frontend: `analyticsCache` (component state in RoomResultsPage) and
    `removedInterventionIds` (localStorage).
- **Intervention metadata is NOT cached on the backend** — every intervention read re-queries Mongo.
  There is no cache layer for intervention content or response counts (only the frontend's
  in-memory analytics cache).

## 8. Existing Lifecycle

### When a room ends

1. Teacher clicks End Session in `RoomDetailPage.jsx` → `PUT /api/rooms/:id`
   `{ isActive: false, endedAt: new Date() }` (`backend/src/routes/rooms.js`).
2. Backend emits `room:ended` to all connected clients, forces a final leaderboard recompute +
   broadcast, and pre-warms the results snapshot (`rebuildSnapshot`) when Redis is enabled.
3. Students auto-navigate (jittered) to the results page; the teacher navigates to it manually.
4. `RoomResultsPage` only loads interventions once `room.endedAt` is set.

### Uploaded materials

- None exist. The only teacher-authored post-session content is intervention `{text, url}`.

### Student access after a room ends

- Students reach ended rooms via Room History (`RoomHistoryPage.jsx`) → results page.
- Intervention content is visible on the results page **only within the 3-day retention window**
  (`contentExpiresAt`); after that the row is removed by the Mongo TTL index and hidden by the
  route layer (`isContentVisible()`). Students who downloaded the `.txt` keep a local copy.
- Transcripts remain in the DB and are API-readable by room members indefinitely (no TTL), but no
  UI presents them to students post-session.

### Expiry mechanisms that exist

- `questioninterventions.contentExpiresAt` — TTL index (`expireAfterSeconds: 0`), 3-day window
  (`retentionWindowDays`, reset on each deliver).
- `passwordresettokens.expires` — TTL index (1 hour).
- `resultsSnapshot` — Redis `EX` TTL (10 minutes).
- Auth JWTs and the socket session lifecycle.

## 9. Existing Limitations

- **No teacher file uploads** — intervention content is text/URL only; "download" is a client-side
  `.txt` export, not retrieval of an uploaded file.
- **No general post-session resource/library** — support material is strictly per-question and
  expires after 3 days; there is no persistent per-session resource store.
- **No expiry extension** — the `savedAt` flag is recorded but `isContentVisible()` no longer
  consults it (per the code comment, saving is treated as a local download); expired content is
  permanently gone from the server.
- **No notifications** — delivered intervention content has no push/email/in-app alert flow; the
  only notices are transient UI strings on the results page. Email (`emailService.js`) covers only
  password reset and account welcome.
- **No backend caching of intervention data** — every intervention/analytics read hits MongoDB.
- **Transcripts are write-only from the UI** — they back live question generation; the read API
  exists and is member-accessible after a room ends, but no student-facing page renders them.
- **No retention policy beyond TTL** — there is no configuration for resource retention; the 3-day
  window is a hardcoded constant (`CONTENT_RETENTION_DAYS = 3`), exposed read-only via
  `GET /api/interventions/config`.
