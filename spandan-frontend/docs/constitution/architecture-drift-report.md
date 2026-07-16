# Architecture Drift Report — Admin Review Queue Removal + Teacher-Owned Question Lifecycle

> Generated: 2026-07-16
> Scope: Remove the admin question review workflow, replace with teacher-owned lifecycle,
>        remove Institution Evaluation Profile concept (already scoped to teacher), update registries.

---

## 1. Summary

The admin question review workflow has been removed from the frontend codebase.
Questions now follow a teacher-owned lifecycle: Teacher Creates → Saves Draft (optional) →
Reviews → Publishes → Available for live session. No admin review step exists.

---

## 2. Files Modified

### Frontend Code

| File | Change |
|---|---|
| `src/core/routing/registry/routeRegistry.ts` | Removed `AdminReviewQueue` and `AdminReviewDetail` lazy imports; removed `admin-review-queue` and `admin-review-detail` route entries |
| `src/core/navigation/registry/workspaceNavRegistry.ts` | Removed `admin-review-queue` nav item from ADMIN group |
| `src/core/layout/utils/workspaces.ts` | Removed `/admin/review-queue` from `WORKSPACE_NAV_LISTS.ADMIN` |
| `src/core/navigation/quick-actions/quickActionsConfig.ts` | Removed `review-queue` quick action; removed entire `review` context (approve/reject/edit) |
| `src/common/constants/routes.ts` | Removed `ROUTE_ADMIN_REVIEW_QUEUE` constant; removed `routeAdminReviewDetail()` function |
| `src/common/constants/apiEndpoints.ts` | Removed `REVIEW_QUEUE` constant; removed `reviewDetail()` function |
| `src/modules/admin/api/queries.ts` | Removed `ReviewQueueItemDTO` interface; removed `useReviewQueue()` and `useReviewDetail()` hooks |
| `src/modules/admin/api/mutations.ts` | Removed `useApproveReviewMutation()`, `useRejectReviewMutation()`, `useEditReviewMutation()`, `useReorderReviewMutation()` |
| `src/modules/admin/api/index.ts` | Updated exports to only export `adminAnalyticsService`, types, and `usePlatformMetrics` |

### Files Deleted

| File | Reason |
|---|---|
| `src/modules/admin/pages/ReviewQueue.tsx` | Placeholder page — no review queue exists |
| `src/modules/admin/pages/ReviewDetail.tsx` | Placeholder page — no review detail exists |

### Context Documents Updated

| File | Changes |
|---|---|
| `src/modules/teacher-question-generation/context.md` | Removed Question Review Service references; replaced review status with DRAFT/PUBLISHED lifecycle; replaced "Submit to Review Queue" with "Publish"; updated workflow to teacher-owned lifecycle |
| `src/modules/admin/context.md` | Removed ReviewQueue.tsx, ReviewDetail.tsx from file list; removed review-queue from routing table and nav tree; removed Question Review from service list; removed review endpoints from API table; removed review queue from prefetch |

### Registry Documents Updated

| File | Changes |
|---|---|
| `docs/constitution/04-backend-mapping.md` | Struck Question Review service row (line 15); replaced Kafka → QRS flow with direct teacher publish; struck Question Review from service-to-folder table |
| `docs/constitution/06-module-registry.md` | Updated teacher dashboard purpose ("pending review" → "upcoming reviews"); updated admin module purpose; removed reviewQueue/reviewDetail from queries.ts description; marked ReviewDetail.tsx and ReviewQueue.tsx as removed |
| `docs/constitution/07-api-registry.md` | Struck Question Review service row; removed entire section 2.4 (Question Review Service endpoints) |
| `docs/constitution/03-folders.md` | Removed "review-queue" from admin folder description |

---

## 3. Teacher-Owned Question Lifecycle (Replacement)

The removed admin review workflow is replaced by:

```
Teacher Creates → Saves Draft (optional) → Reviews → Publishes → Available for live session
```

- No `PENDING_REVIEW` / `APPROVED` / `REJECTED` / `CHANGES_REQUESTED` / `ORPHANED` statuses
- Question status is now: `DRAFT` | `PUBLISHED`
- Publication is immediate — no approval gate
- The Question Review Service (`:8084`) endpoints are no longer consumed by the frontend

---

## 4. Evaluation Profile Scoping

No code changes were required — "Institution Evaluation Profile" was already not present as a string
in the codebase. Evaluation Profiles are already scoped to the teacher workspace only
(route at `/teacher/evaluation-profiles`, registered in `routeRegistry.ts` and `workspaceNavRegistry.ts`).

---

## 5. Remaining Concerns

- `queryKeys.review.*` may still exist in `core/api/queryKeys.ts` — verify if any consumers remain
- Backend Question Review Service (`:8084`) still exists — frontend no longer calls it
- The `mutations.ts` file in `admin/api/` is now empty (no mutations exported) — consider removal or repurposing
- Notification categories review: verify teacher-notifications context.md no longer references "Pending Approval" / "Review Queue" / "Question Review" categories
