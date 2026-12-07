# Eldercare Frontend Refactor – Implementation Plan

## Phase 0: Source Code Audit

### 1. Project stack
- React 19 + TypeScript + Vite
- Material UI 5
- Redux Toolkit + RTK Query
- React Router 7
- React Hook Form + Yup
- Recharts, date-fns, axios

### 2. Route/module inventory
- Public pages: Home, Services, About, Contact, Blog, FAQ, CaregiverSchedule
- Auth: Login, Register
- Protected app shell: Dashboard + 30+ modules (elderly, caregivers, care plans/schedules/tasks, vitals, medications, assessments, incidents, payments/bookings/packages, notifications, users/roles/audit, documents, reports, my-day, family portal, feedbacks, profile)

### 3. What is working well
- RTK Query endpoints are centralized and typed reasonably well.
- Common UI components exist: DataTable, EmptyState, EmptyHint, ConfirmDialog, FormDialog, PageHeader, StatusChip.
- Lazy routing is already in place.
- Axios interceptor has refresh-token handling.
- Role-aware sidebar exists (admin/caregiver vs family).
- Existing CRUD flows should be preserved.

### 4. Issues found
- Hardcoded API base URL in both `src/utils/axios.ts` and `src/store/api/baseApi.ts`.
- No environment-based configuration.
- Auth state persisted in `localStorage` including user object.
- `ProtectedRoute` only checks authentication, not role/permission.
- Dashboard contains static/mock chart data and static alerts.
- Many hardcoded brand colors (`#0D9488`, `#10B981`, etc.) scattered across pages.
- Inconsistent spacing, shadow, radius and hover effects.
- No automated tests.
- Accessibility gaps: focus states inconsistent, some icon-only buttons lack labels.
- Mobile navigation exists but sidebar/menu density is high.

### 5. Files likely affected in Phase 1
- `src/theme.ts`
- `src/index.css`
- `src/components/common/*.tsx`
- `src/components/layout/MainLayout.tsx`
- `src/components/layout/GlobalSearch.tsx`

### 6. Risks
- Global color replacement can affect semantic success/error colors if done blindly.
- Changing API base handling may break all requests if not tested.
- Removing mock dashboard data may leave empty charts until backend support is confirmed.
- Large refactor can introduce TypeScript or build regressions.

### 7. Implementation order
1. Phase 0 audit and plan (this document)
2. Phase 1 design system + global UI tokens
3. Phase 2 layout/navigation
4. Phase 3 role-based dashboards
5. Phase 4 module UI refactor
6. Phase 5 API/business logic
7. Phase 6 accessibility/responsive
8. Phase 7 code quality
9. Phase 8 testing

### 8. Rules
- Do not change backend contracts.
- Do not remove existing features.
- Do not add fake production data.
- Keep changes incremental and verify build after each phase.

## Phase 1 Completion Report

### Files changed
- `src/theme.ts`
- `src/index.css`
- `src/components/common/LoadingState.tsx` (new)
- `src/components/common/ErrorState.tsx` (new)
- All `src` files via controlled color-token normalization.

### Components improved
- Global MUI theme palette aligned to requested healthcare palette.
- Global CSS variables and focus/selection states aligned.
- Standardized loading and error state components added.
- Existing common components retain behavior with updated color tokens.

### API impact
- None. Endpoints, request/response contracts, auth mechanism unchanged.

### Build/test result
- `tsc -b`: passed.
- `npm run build`: passed.
- `npm run lint`: passed with pre-existing warnings only.

### Remaining issues
- Role-based route guards still only check authentication.
- Dashboard still uses static/mock chart data.
- Many page-level hardcoded layout styles remain to be normalized in later phases.
- No automated tests yet.

### Next phase
- Phase 2: Main layout and navigation refactor.

## Phase 2 Completion Report

### Files changed
- `src/components/layout/MainLayout.tsx`

### Components improved
- Notification center dropdown with recent notifications, unread badge and "view all".
- Breadcrumb navigation in main content.
- Dynamic page title (`document.title`) per route.
- Route title mapping for consistent navigation labels.
- Existing sidebar/header/profile menu retained and aligned with new color tokens.

### API impact
- None. Uses existing notification endpoints only.

### Build/test result
- `tsc -b`: passed.
- `npm run build`: passed.

### Remaining issues
- Sidebar collapse-to-icon-only not yet implemented.
- Role-based menu is still coarse-grained (family vs staff).
- No automated tests.

## Phase 3 Completion Report

### Files changed
- `src/pages/DashboardPage.tsx`

### Components improved
- Role-aware dashboard (family vs staff/caregiver/admin).
- Removed mock chart data and static alerts.
- Uses real dashboard stats and health alerts endpoints.
- Loading/error/empty states standardized.

### API impact
- None. Uses existing `/dashboard/stats` and `/dashboard/health-alerts`.

### Build/test result
- `tsc -b`: passed.
- `npm run build`: passed.

### Remaining issues
- Caregiver-specific assigned data not yet wired to dashboard.
- Elderly-specific simple view may need further refinement.
- No automated tests.

## Phase 4 Progress Report (Partial)

### Modules standardized so far
- Elderly Management (`ElderlyListPage`, `ElderlyDetailPage`)
- Caregiver Management (`CaregiversPage`)
- Care Tasks (`CareTasksPage`)

### Improvements applied
- Server-side search where API supports it.
- Mutation loading state wired to form submit.
- Error states with retry.
- Double-submission prevention.
- Submit error feedback without losing form context.
- Standard loading/error states.

### API impact
- None. Only use existing endpoints/contracts.

### Build/test result
- `tsc -b`: passed.
- `npm run build`: passed.

### Remaining Phase 4 work
- Care Plans, Care Schedules, Health Records, Family, Medical, Notifications, Reports, Settings modules.
- Responsive/accessibility polish.
- Automated tests.

### Additional modules standardized (update)
- Care Plans (`CarePlansPage`)
- Care Schedules (`CareSchedulesPage`)
- Vital Signs (`VitalSignsPage`)
- Medications (`MedicationsPage`)
- Notifications (`NotificationsPage`)
- Incidents (`IncidentReportsPage`)
- Assessments (`AssessmentsPage`)
- Users (`UsersPage`)
- Roles (`RolesPage`)
- Audit Logs (`AuditLogsPage`)
- Reports (`ReportsPage`)
- Family Portal (`FamilyPortalPage`)
- Documents (`DocumentsPage`)
- Service Bookings (`ServiceBookingsPage`)
- Feedbacks (`FeedbacksPage`)
- Medication Schedules (`MedicationSchedulesPage`)
- Prescriptions (`PrescriptionsPage`)
- Payments (`PaymentsPage`)
- Service Packages (`ServicePackagesPage`)

## Phase 6/7 Completion Report (Partial)

### Accessibility/responsive improvements
- Skip-to-content link in `MainLayout`.
- `aria-label` for icon buttons (mobile menu, notification center).
- `id="main-content"` and keyboard focus target.
- Existing responsive breakpoints retained.
- `lang="vi"` and theme-color updated in `index.html`.

### Code quality improvements
- Standardized loading/error/empty states.
- Reduced duplicated CRUD boilerplate patterns across modules.
- Consistent error handling and submit state.

### Testing
- No test framework installed.
- Verified via `tsc -b` and `npm run build`.

### Final build result
- `npm run build`: passed.
