# Tasks: Shuttle Operations Platform

**Input**: Design documents from `/specs/001-shuttle-ops-platform/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/openapi.yaml`

**Tests**: Validation tasks are included at integration and release level.  
**Organization**: Tasks are grouped by user story to enable independent
implementation and testing of each iteration.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the baseline frontend, backend, tooling, and local environment.

- [ ] T001 Create repository structure in `frontend/` and `backend/`
- [ ] T002 Initialize NestJS backend project in `backend/package.json`
- [ ] T003 [P] Initialize React frontend project in `frontend/package.json`
- [ ] T004 [P] Create Docker Compose local stack in `docker-compose.yml`
- [ ] T005 [P] Add environment template in `.env.example`
- [ ] T006 [P] Configure linting and formatting in `frontend/eslint.config.js` and `backend/eslint.config.js`
- [ ] T007 Add CI workflow skeleton in `.github/workflows/ci.yml`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that blocks all later business slices.

- [ ] T008 Configure Prisma and PostgreSQL connection in `backend/prisma/schema.prisma`
- [ ] T009 Create initial database migration from `specs/001-shuttle-ops-platform/database-schema.sql` into `backend/prisma/migrations/`
- [ ] T010 [P] Implement shared role guards and auth middleware in `backend/src/common/auth/`
- [ ] T011 [P] Implement audit logging module in `backend/src/modules/audit/`
- [ ] T012 [P] Implement notification persistence module in `backend/src/modules/notifications/`
- [ ] T013 Create shared status enums and validators in `backend/src/common/domain/`
- [ ] T014 [P] Create API client foundation in `frontend/src/services/api.ts`
- [ ] T015 [P] Create role-aware routing shell in `frontend/src/app/router.tsx`
- [ ] T016 Implement user/session state management in `frontend/src/features/auth/`
- [ ] T017 Create base layout shells for passenger and back-office in `frontend/src/components/layout/`
- [ ] T018 Validate foundational contracts against `specs/001-shuttle-ops-platform/contracts/openapi.yaml`

**Checkpoint**: Foundation ready. User story implementation can begin.

---

## Phase 3: User Story 1 - Passenger Booking and Core Scheduling (Priority: P1) 🎯 MVP

**Goal**: Deliver searchable trips, seat selection, booking, and trip publication.

**Independent Test**: Admin can publish a trip and a passenger can book seats
without duplicate-seat errors.

- [ ] T019 [P] [US1] Implement user and staff management models in `backend/src/modules/users/`
- [ ] T020 [P] [US1] Implement stop and route models in `backend/src/modules/routes/`
- [ ] T021 [P] [US1] Implement vehicle and seat layout models in `backend/src/modules/vehicles/`
- [ ] T022 [US1] Implement trip scheduling service in `backend/src/modules/trips/trip.service.ts`
- [ ] T023 [US1] Implement booking and seat reservation service in `backend/src/modules/bookings/booking.service.ts`
- [ ] T024 [US1] Implement auth endpoints in `backend/src/modules/auth/auth.controller.ts`
- [ ] T025 [US1] Implement route and trip admin endpoints in `backend/src/modules/trips/trip.controller.ts`
- [ ] T026 [US1] Implement trip search and booking endpoints in `backend/src/modules/bookings/booking.controller.ts`
- [ ] T027 [P] [US1] Build passenger auth screens in `frontend/src/features/auth/pages/`
- [ ] T028 [P] [US1] Build passenger search and seat selection screens in `frontend/src/features/booking/pages/`
- [ ] T029 [US1] Build admin route, vehicle, and trip setup screens in `frontend/src/features/booking/admin/`
- [ ] T030 [US1] Validate MVP booking flow using `specs/001-shuttle-ops-platform/quickstart.md`

---

## Phase 4: User Story 2 - Dispatch, Driver, and Trip Execution (Priority: P2)

**Goal**: Deliver dispatch board, driver manifest, boarding, and trip execution.

**Independent Test**: Driver can view today’s trip, mark boarding states, and
operations can monitor trip execution.

- [ ] T031 [P] [US2] Implement trip event and execution models in `backend/src/modules/dispatch/`
- [ ] T032 [P] [US2] Implement trip stop progress service in `backend/src/modules/dispatch/dispatch.service.ts`
- [ ] T033 [US2] Implement driver manifest and boarding endpoints in `backend/src/modules/dispatch/driver.controller.ts`
- [ ] T034 [US2] Implement dispatch board endpoints in `backend/src/modules/dispatch/admin.controller.ts`
- [ ] T035 [US2] Implement trip status transition rules in `backend/src/modules/trips/trip-status.service.ts`
- [ ] T036 [P] [US2] Build dispatch dashboard screens in `frontend/src/features/dispatch/pages/`
- [ ] T037 [P] [US2] Build driver manifest and stop execution screens in `frontend/src/features/dispatch/driver/`
- [ ] T038 [US2] Build customer service adjustment UI for seat and trip changes in `frontend/src/features/dispatch/support/`
- [ ] T039 [US2] Wire notification triggers for execution exceptions in `backend/src/modules/notifications/event-handlers/`
- [ ] T040 [US2] Add operational audit events in `backend/src/modules/audit/audit-events.ts`
- [ ] T041 [US2] Validate dispatch and execution scenarios using `specs/001-shuttle-ops-platform/business-flows.md`

---

## Phase 5: User Story 3 - Cash Settlement and Financial Reconciliation (Priority: P3)

**Goal**: Deliver realistic cash handover, cashier confirmation, and accountant reconciliation.

**Independent Test**: Completed trip can pass through driver settlement, cashier
confirmation, and accountant daily review.

- [ ] T042 [P] [US3] Implement finance entities and repositories in `backend/src/modules/finance/`
- [ ] T043 [US3] Implement settlement calculation service in `backend/src/modules/finance/settlement.service.ts`
- [ ] T044 [US3] Implement bank transfer verification service in `backend/src/modules/finance/transfer-verification.service.ts`
- [ ] T045 [US3] Implement driver settlement endpoints in `backend/src/modules/finance/driver-finance.controller.ts`
- [ ] T046 [US3] Implement cashier settlement endpoints in `backend/src/modules/finance/cashier-finance.controller.ts`
- [ ] T047 [US3] Implement accountant reconciliation endpoints in `backend/src/modules/finance/accountant-finance.controller.ts`
- [ ] T048 [P] [US3] Build driver settlement UI in `frontend/src/features/finance/driver/`
- [ ] T049 [P] [US3] Build cashier settlement queue UI in `frontend/src/features/finance/cashier/`
- [ ] T050 [P] [US3] Build accountant reconciliation UI in `frontend/src/features/finance/accountant/`
- [ ] T051 [US3] Add finance-specific audit trails in `backend/src/modules/audit/finance-audit.service.ts`
- [ ] T052 [US3] Validate reconciliation scenarios using `specs/001-shuttle-ops-platform/quickstart.md`

---

## Phase 6: User Story 4 - Optimization, Analytics, and Governance (Priority: P4)

**Goal**: Deliver route optimization, management dashboards, and governance reports.

**Independent Test**: Admin can optimize a future trip and manager can review
read-only KPI and governance reports.

- [ ] T053 [P] [US4] Implement optimization run model and repository in `backend/src/modules/optimization/`
- [ ] T054 [US4] Implement route graph and heuristic optimization service in `backend/src/modules/optimization/optimizer.service.ts`
- [ ] T055 [US4] Implement optimization endpoints in `backend/src/modules/optimization/optimization.controller.ts`
- [ ] T056 [US4] Implement dashboard aggregation service in `backend/src/modules/reports/dashboard.service.ts`
- [ ] T057 [US4] Implement governance and audit report endpoints in `backend/src/modules/reports/governance.controller.ts`
- [ ] T058 [P] [US4] Build optimization comparison UI in `frontend/src/features/optimization/pages/`
- [ ] T059 [P] [US4] Build dashboard and KPI UI in `frontend/src/features/reports/dashboard/`
- [ ] T060 [P] [US4] Build manager governance report UI in `frontend/src/features/reports/governance/`
- [ ] T061 [US4] Add authorization checks for manager versus admin reports in `backend/src/common/auth/report-policies.ts`
- [ ] T062 [US4] Add optimization history visualization in `frontend/src/features/optimization/history/`
- [ ] T063 [US4] Validate optimization and analytics flows using `specs/001-shuttle-ops-platform/business-flows.md`

---

## Phase 7: Polish and Cross-Cutting Concerns

**Purpose**: Final hardening, release readiness, and documentation alignment.

- [ ] T064 [P] Update product and feature documentation links in `PRODUCT_SPEC.md`
- [ ] T065 [P] Add seed data scripts for four demo iterations in `backend/prisma/seed.ts`
- [ ] T066 Add end-to-end smoke tests for the four iterations in `backend/tests/integration/`
- [ ] T067 [P] Add Playwright smoke flows for passenger and back-office paths in `frontend/tests/`
- [ ] T068 Add performance validation for search, booking, and optimization in `backend/tests/performance/`
- [ ] T069 Review role permissions against the 200 use-case catalog in `specs/001-shuttle-ops-platform/use-cases.md`
- [ ] T070 Run full quickstart validation and release checklist from `specs/001-shuttle-ops-platform/quickstart.md`

---

## Dependencies and Execution Order

- **Phase 1** has no dependencies.
- **Phase 2** depends on Phase 1 and blocks all user stories.
- **Phase 3** starts after Phase 2 and produces the MVP.
- **Phase 4** depends on core trip and booking foundations from Phase 3.
- **Phase 5** depends on trip execution data from Phase 4 and booking data from Phase 3.
- **Phase 6** depends on route/trip data from Phase 3, execution data from Phase 4, and finance/reporting signals from Phase 5.
- **Phase 7** depends on whichever user story phases are in target release scope.

## Parallel Opportunities

- Setup tasks marked `[P]` can run in parallel.
- In each user story phase, backend models/services and frontend screens on
  separate files can run in parallel.
- Finance UI for driver, cashier, and accountant can run in parallel once
  finance APIs stabilize.
- Optimization UI and report UI can run in parallel once aggregation contracts
  are defined.

## Implementation Strategy

### MVP First

1. Complete Phase 1 and Phase 2.
2. Complete Phase 3 and validate booking flow.
3. Demo trip publication, seat reservation, and booking confirmation.

### Iterative Delivery

1. Iteration 1 = Phase 3
2. Iteration 2 = Phase 4
3. Iteration 3 = Phase 5
4. Iteration 4 = Phase 6

### Team Split Suggestion

- Developer A: Auth, users, booking, passenger web
- Developer B: Trips, dispatch, driver workflows
- Developer C: Finance and reconciliation
- Developer D: Optimization, reports, and test hardening
