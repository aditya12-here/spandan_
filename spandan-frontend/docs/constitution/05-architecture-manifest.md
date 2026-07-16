# 05 — Architecture Manifest

> **Question this answers:** *What are all the architectural assets and how do they interconnect?*

---

## 1. Layer Map

```
src/
├── main.tsx              — single entry point
├── common/               — cross-cutting utilities (5 domains)
├── core/                 — platform infrastructure (10 domains)
└── modules/              — bounded contexts (5 modules)
```

Dependency direction (strict, enforced by ESLint):
`modules → core → common`. Never reverse. Modules never import sibling modules.

---

## 2. Common Layer (`src/common/`)

### 2.1 Permissions (`src/common/permissions/`)
- **Models:** `SpandanRole`, `SpandanAction`, role-permission matrix
- **Registry:** static `ROLE_PERMISSIONS` map
- **Utils:** `can()`, `hasRole()`, `filterByPermission()`
- **Hooks:** `useCan`, `usePermissions`, `useRole`
- **Components:** `Can`, `PermissionGate`, `RoleGate`
- **Integration:** `routeGuard.tsx` — wraps route guards with permission checks
- **Navigation:** `workspaceDetermination.ts` — resolves which workspace to render
- **Tests:** 5 test files (can, filterByPermission, hasRole, permissionMap, useCan)

### 2.2 Validation (`src/common/validation/`)
- **Schemas:** Zod schemas for auth, API, common, file validation
- **Helpers:** async validation, composition, error mapping, message formatting
- **Hooks:** `useAccessibleForm`, `useAsyncValidation`
- **Integration:** `api.ts` (API error→schema mapping), `rhf.ts` (React Hook Form adapter)
- **Tests:** 4 schema test files + 4 helper/hook/integration test files

### 2.3 Helpers (`src/common/helpers/`)
- 16 pure-utility modules: accessibility, analytics, api, array, date, dom, error, file, number, object, pagination, realtime, search, security, string, url, ui
- Tests: 16 co-located `*.test.ts` files

### 2.4 Constants (`src/common/constants/`)
- Route paths, API endpoint templates, storage keys, breakpoints, timeouts, HTTP status codes, MIME types, validation limits, animation durations, theme values, accessibility constants, DOM constants, environment config, error codes, UI constants, header names

### 2.5 Localization (`src/common/localization/`)
- i18next-based internationalization infrastructure
- `LocalizationProvider`, `useTranslate`, `useLocale`, `useDirection`
- Formatting hooks: `useFormatDate`, `useFormatNumber`, `useFormatRelativeTime`, `useFormatList`
- Locale store (Zustand), locale detection, direction resolution, format caches
- Locale files: `en/common.json`, `en/errors.json`, `en/navigation.json`, `en/validation.json`

### 2.6 Assets (`src/common/assets/`)
- Logo, icons, illustrations, images, animations, audio, documents, fonts
- Typed registry for images, optimized `<Image>`/`<Picture>` components

---

## 3. Core Platform (`src/core/`)

### 3.1 Design System (`src/core/design-system/`)
Three tiers:

| Tier | Location | Contents |
|------|----------|----------|
| Foundation | `foundation/` | `cn()` utility, `ThemeProvider`, `tokens.ts`, `tokens.css`, `container.ts`, `typography.ts`, `useReducedMotion` |
| Components | `components/` | Button, Card (3 variants), Input, Select, Modal, Badge, Avatar (with extras), Spinner, Drawer, Tooltip, Skeleton, EmptyState, ErrorBanner, Pagination, Toast, Dialog |
| Data Display | `data-display/` | MetricCard, StatisticCard, SummaryCard, InformationCard, SelectableCard, ScoreCard, StatusBadge, Progress, Timeline, ActivityFeed, Leaderboard, AnimatedNumber; hooks: useCountUp, useDelayedRender, useRealtimeNumber; utils: formatters, motion |
| Educational | `educational/` | SectionCard, InterventionCard, RecommendationCard, EvaluationCard, DiscussionCard, HomeworkCard, CourseProgressCard, QuestionTypeBadge |

### 3.2 Layout (`src/core/layout/`)
- **App Shell:** `AppShell.tsx` + `ErrorBoundary.tsx` + `LoadingBoundary.tsx`
- **Header:** Header, ProfileMenu, NotificationArea, RealtimeStatusBadge, GlobalSearch, SpandanWordmark, WorkspaceTitle
- **Sidebar:** `Sidebar.tsx` + `SidebarItem.tsx`
- **Navigation:** TopNav, BottomNav, Breadcrumb
- **Page Layout:** `PageLayout.tsx`, `SectionHeader.tsx`, `Tabs.tsx`
- **Workspace Layout:** `WorkspaceLayout.tsx`
- **Context Panel:** `ContextPanel.tsx`
- **Hooks:** `useLayoutState`, `useResponsiveBreakpoint`
- **Utils:** Document title, scroll restore, require auth, safe area, workspace meta, layout primitives

### 3.3 Navigation (`src/core/navigation/`)
- **Tabs:** `Tabs.tsx` (generic), `ScrollableTabs.tsx`
- **Segmented Control:** `SegmentedControl.tsx`, `ResponsiveSegmentedControl.tsx`
- **Search:** `GlobalSearchOverlay.tsx`, `ContextSearch.tsx`, `recentSearches.ts`
- **Command Palette:** `CommandPalette.tsx`, `commandRegistry.ts`
- **Quick Actions:** `QuickActionButton.tsx`, `quickActionsConfig.ts`
- **Sidebar:** `SidebarItem.tsx`, `SidebarGroup.tsx`, `NestedMenu.tsx`, `MobileDrawer.tsx`
- **Registry:** `workspaceNavRegistry.ts`, `navTypes.ts`
- **Utils:** breadcrumbHelpers, permissionHelpers, routeHelpers, searchHelpers
- **Hooks:** `useBreadcrumbLabels`, `useKeyboardShortcut`
- **Other:** NavGroup, UserMenu, WorkspaceSwitcher, Breadcrumbs

### 3.4 Routing (`src/core/routing/`)
- **Router:** `AppRouter.tsx` (lazy-loaded routes)
- **Route table:** `routes.ts` (route config definitions)
- **Registry:** `routeRegistry.ts` (all route entries with metadata), `types.ts`, `helpers.ts`
- **Workspaces:** StudentWorkspace, TeacherWorkspace, AdminWorkspace, SharedWorkspace, WorkspaceLoader
- **Guards:** AuthGuard, GuestGuard, RoleGuard, SessionGuard, MaintenanceGuard, GuardComposer
- **Errors:** NotFound, ServerError, NetworkError, Unauthorized, SessionExpired, Maintenance
- **Transitions:** `RouteTransition.tsx`
- **Utils:** redirectSafety, searchParams, useDocumentRoute, useFocusRoute, useScrollRestoration, useTypedParams

### 3.5 State (`src/core/state/`)
- **Query Client:** `queryClient.ts` (TanStack Query singleton, staleTime 30s, gcTime 5min, retry 2)
- **Query Keys:** `queryKeys.ts` — centralized key factory (auth, analytics, students, sessions, questions, resources, interventions, notifications, admin, live sessions, reports, transcription, polling, realtime)
- **Stores (Zustand):** authStore, layoutStore, themeStore, uiStore, websocketStore, a11yStore
- **Persistence:** namespace, migration, partialize — all Zustand persist middleware
- **Hydration:** `useHasHydrated`
- **Hooks:** `useAuth`, `useFocusRoute`, `useOptimisticMutation`, `useResetAllStores`
- **Errors:** `storeError.ts`
- **Tests:** 6 test files

### 3.6 WebSocket (`src/core/websocket/`)
- **Client:** `client.ts` (STOMP-over-WebSocket core client)
- **Connection Manager:** `connectionManager.ts` (connect, disconnect, reconnect)
- **Subscription Manager:** `subscriptionManager.ts` (subscribe, unsubscribe, topic routing)
- **Event Dispatcher:** `eventDispatcher.ts` (typed event bus)
- **Event Registry:** `eventRegistry.ts` (topic→handler mapping)
- **Backoff:** `backoff.ts` (exponential backoff with jitter)
- **Heartbeat:** `heartbeat.ts`
- **Store:** `store.ts` (Zustand store for connection state)
- **Provider:** `RealtimeProvider.tsx`
- **Types:** `types.ts` (connection states, topic types, event payloads)
- **Hooks:** `useStompTopic`, `useRealtimeConnection`, `useRealtimeEvent`, `useWebSocket`

### 3.7 Providers (`src/core/providers/`)
- **Provider tree** (10 layers): `Providers.tsx`
- **Individual providers:** accessibilityProvider, appConfigProvider, errorBoundaryProvider, notificationProvider, suspenseProvider
- **Entry:** `App.tsx` (wraps Providers + Router)
- **Test helpers:** `testComposeProviders.tsx`
- **Tests:** 4 test files (accessibility, appConfig, errorBoundary, notification)

### 3.8 Hooks (`src/core/hooks/`)
- **Auth:** `useCurrentUser`
- **Responsive:** `useBreakpoint`, `useMediaQuery`, `useResponsive`
- **Storage:** `useLocalStorage`, `useSessionStorage`, `useStorage`
- **Utility:** useDebounce, useDebouncedValue, useThrottle, useThrottledValue, usePrevious, useMounted, useClipboard, useVisibility

### 3.9 Types (`src/core/types/`)
- **API:** request/response wrappers, pagination, sorting, filtering, metadata, errors
- **Auth:** user, tokens, authentication models
- **Common:** branded types, roles, entities, async wrappers
- **Errors:** application error hierarchy
- **WS:** connection states, event topics, payload shapes
- **Analytics:** metrics, stats, trends, comparisons, time series
- **Notifications:** notifications, alerts, badges, toasts, preferences
- **UI:** breakpoints, themes, drawers, modals, dialogs, tables, selections
- **Forms:** field errors, form state, submission state
- **Config:** app config, environment, feature flags
- **Routing:** breadcrumbs, route metadata, route params
- **Utility:** deepPartial, nullable, optional, result, dictionary, valueObject
- **Tests:** 4 test files (api, common, utility, ws)

### 3.10 Utils (`src/core/utils/`)
- 15 categories of pure utility functions (100+ files):
  accessibility, api, array (11), common (2), date (13), dom (3), error (6), file (4), number (10), object (11), security (5), string (10), time (4), url (10), validation (5)
- **Tests:** 12 test files covering all categories

---

## 4. Module Layer (`src/modules/`)

### 4.1 Authentication (`src/modules/authentication/`)
- **Store:** Zustand + localStorage persistence (tokens, user, session)
- **API:** `api.ts` (singleton service), `authService.ts` (REST calls)
- **Mutations:** login, logout, refresh (TanStack Query)
- **Queries:** profile, session status
- **Hooks:** useLogin, useLogout, useOtp, useForgotPassword, useProfile, useSessionExpiry
- **Components:** OtpInput, PasswordField, RememberMeCheckbox, SessionExpiredDialog
- **Views:** LoginView, ForgotPasswordView, OtpView
- **Endpoints:** `endpoints.ts`
- **Validation:** Zod schemas
- **Refresh Scheduler:** `refreshScheduler.ts` (single-flight token refresh)
- **Tests:** 5 test files (guards, refreshScheduler, store, useLogin, useSessionExpiry)

### 4.2 Student (`src/modules/student/`)
- **Workspace Root:** `StudentWorkspaceRoot.tsx` + `StudentWorkspaceErrorFallback.tsx`
- **Pages:** Home, Analytics, Leaderboard, LearningSupport, LiveSession, Notifications, Profile
- **API:** `analyticsService.ts`, `queries.ts`
- **Hooks:** `useStudentSession`, `useStudentPrefetch`, `useStudentNotificationsBridge`
- **Workspace index:** workspace configuration
- **Tests:** 3 hook test files

### 4.3 Teacher (`src/modules/teacher/`)
- **Pages:** Dashboard, Analytics, Sessions, SessionDetail, LiveMonitoring, Students, Interventions, QuestionGeneration, Resources, ResourcesHistory, Notifications, Transcript
- **API:** sessionsService, queries, mutations
- **Workspace index:** workspace configuration

### 4.4 Admin (`src/modules/admin/`)
- **Pages:** Dashboard, LiveControl, QuestionLibrary, QuestionEditor, Publish, EvaluationProfiles, Notifications
- **API:** analyticsService, queries
- **Workspace index:** workspace configuration

### 4.5 Shared (`src/modules/shared/`)
- **Pages:** Settings, Help (cross-role)

### 4.6 Notifications (`src/modules/notifications/`)
- **API:** notificationsService, queries, mutations

---

## 5. Cross-Cutting Integration Points

### 5.1 Where Auth token flows
```
Auth Service → modules/authentication/api.ts → useLogin
→ authStore (Zustand, persisted to localStorage)
→ core/api/client (interceptor reads useAuthStore.getState().accessToken)
→ Proxy/Gateway validates JWT
→ All subsequent authenticated requests
```

### 5.2 Where WebSocket connects
```
RealtimeProvider (mounts in Providers.tsx)
→ connectionManager (reads JWT from authStore)
→ STOMP handshake via client.ts
→ subscriptionManager handles subscribe/unsubscribe per component lifecycle
→ eventDispatcher routes to hooks: useStompTopic, useRealtimeEvent
```

### 5.3 Where routing resolves
```
AppRouter → routeRegistry.ts (all routes)
→ GuardComposer (AuthGuard → RoleGuard → SessionGuard)
→ WorkspaceLoader → [StudentWorkspace | TeacherWorkspace (module-owned) | AdminWorkspace]
→ Lazy-loaded feature page
```

### 5.4 Where permissions gate
```
common/permissions/permissionMap.ts (ROLE_PERMISSIONS)
→ PermissionGate / RoleGate / Can components
→ routeGuard.tsx (wraps route-level permission checks)
→ workspaceDetermination.ts (which workspace to render per role)
```

---

## 6. File & Directory Conventions

| Convention | Rule |
|---|---|
| Barrel exports | Every `<area>/index.ts` is the public API. No deep imports. |
| Test placement | Co-located `*.test.ts(x)` or sibling `__tests__/` directory |
| Import order | External → `@/common` → `@/core` → `@/modules` → relative |
| Component file | PascalCase, `.tsx` extension |
| Hook file | camelCase with `use` prefix, `.ts` extension |
| Util file | camelCase, `.ts` extension |
| Type file | PascalCase, `.ts` extension |
| Folder naming | kebab-case for feature folders |
| No `any` | TypeScript strict mode across entire codebase |
| No circular deps | Enforced by review; `eslint-plugin-boundaries` planned |
