# Implementation Plan: Shuttle Operations Platform

**Branch**: `001-shuttle-ops-platform` | **Date**: 2026-04-15 | **Spec**: [spec.md](/media/thinh/New%20Volume/AIShuttleBookingSystem/specs/001-shuttle-ops-platform/spec.md)
**Input**: Feature specification from `/specs/001-shuttle-ops-platform/spec.md`

## Summary

Build a web-based shuttle operations platform that starts with trip publication
and passenger booking, then expands into dispatch execution, finance
reconciliation, and route optimization. The implementation approach uses a
modular backend, a responsive frontend, a relational database with strict
integrity rules, and explicit iteration boundaries aligned with the four
business slices defined in the specification.

## Technical Context

**Language/Version**: TypeScript 5 for frontend and backend; SQL targeting PostgreSQL 16  
**Primary Dependencies**: React 19, Vite 6, Tailwind CSS 4, NestJS 11, Prisma 6  
**Storage**: PostgreSQL 16  
**Testing**: Vitest, Playwright, Jest, and API integration tests  
**Target Platform**: Linux server deployment with responsive web clients  
**Project Type**: Web application with frontend and backend services  
**Performance Goals**: Search < 3s, booking commit < 5s, optimization result < 10s  
**Constraints**: One operator only, no online gateway payment, no live GPS, strong role segregation  
**Scale/Scope**: 4 iterations, ~200 documented use cases, hundreds of bookings per day for MVP

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- ✅ Domain-First Documentation: spec, use cases, and business flows are defined.
- ✅ Database-First Design: ERD and schema artifacts are required in this plan.
- ✅ Secure and Auditable Operations: roles, audit needs, and finance controls are included.
- ✅ Iterative Delivery in Independent Slices: four iterations map to independent business value.
- ✅ Operational Realism Over Demo Fiction: driver cash handover and reconciliation are modeled.

## Project Structure

### Documentation (this feature)

```text
specs/001-shuttle-ops-platform/
├── plan.md
├── research.md
├── data-model.md
├── database-schema.sql
├── business-flows.md
├── use-cases.md
├── quickstart.md
├── contracts/
│   └── openapi.yaml
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── routes/
│   │   ├── trips/
│   │   ├── bookings/
│   │   ├── dispatch/
│   │   ├── finance/
│   │   ├── optimization/
│   │   ├── notifications/
│   │   ├── reports/
│   │   └── audit/
│   ├── common/
│   └── prisma/
└── tests/
    ├── contract/
    ├── integration/
    └── unit/

frontend/
├── src/
│   ├── app/
│   ├── pages/
│   ├── features/
│   │   ├── auth/
│   │   ├── booking/
│   │   ├── dispatch/
│   │   ├── finance/
│   │   ├── optimization/
│   │   └── reports/
│   ├── components/
│   └── services/
└── tests/
```

**Structure Decision**: Use a web application split into `frontend/` and
`backend/` so that passenger and operations experiences can evolve independently
while sharing a single documented domain model and API contract.

## Delivery Model by Iteration

### Iteration 1

- Core identity and role setup
- Route, stop, vehicle, and trip master data
- Search, seat selection, booking, and notifications

### Iteration 2

- Dispatch board and trip execution
- Driver manifest and stop execution
- Operational exceptions and customer service adjustments

### Iteration 3

- Payment state control
- Driver settlement and cashier confirmation
- Accountant reconciliation and finance governance

### Iteration 4

- Route optimization and optimization history
- KPI dashboards and route analytics
- Governance reports, audit tools, and release hardening

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Separate finance module | Cash settlement and reconciliation have distinct permissions and audit rules | Folding finance into bookings would blur accountability |
| Separate optimization module | Optimization has specialized inputs, history, and approval workflow | Embedding logic inside trips would reduce explainability |
