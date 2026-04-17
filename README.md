# AI Shuttle Booking System

AI Shuttle Booking System is a web-based platform for interprovincial shuttle and limousine operators. It is designed to replace manual booking and operations workflows with a centralized system for trip publishing, seat booking, dispatch execution, cash reconciliation, and route optimization.

At the current stage, this repository primarily contains product and implementation artifacts for the `001-shuttle-ops-platform` feature. The application source structure and delivery plan are already defined, while implementation tasks are documented for future development.

## Product Goals

- Let passengers search trips, choose seats, and create bookings reliably
- Help operators publish trips and avoid double-booked seats
- Give drivers and dispatchers a shared operational view of trip execution
- Support cashier and accountant reconciliation workflows for real-world cash handling
- Provide route optimization suggestions and management KPIs for decision-making

## Planned MVP Scope

The product is split into four business-first iterations:

1. Passenger booking and core scheduling
2. Dispatch, driver workflows, and trip execution
3. Cash settlement and financial reconciliation
4. Route optimization, analytics, and governance

## Planned Tech Stack

- Frontend: TypeScript 5, React 19, Vite 6, Tailwind CSS 4
- Backend: TypeScript 5, NestJS 11, Prisma 6
- Database: PostgreSQL 16
- Testing: Vitest, Playwright, Jest, API integration tests

## Repository Status

This repository is currently documentation-first. The main implementation plan defines a future structure like:

```text
frontend/
backend/
specs/
```

The repository currently includes:

```text
AGENTS.md
PRODUCT_SPEC.md
FEATURE_SPEC_USER_AUTHENTICATION.md
specs/001-shuttle-ops-platform/
```

## Key Documentation

- `PRODUCT_SPEC.md`: High-level product definition, actors, scope, and feature descriptions
- `specs/001-shuttle-ops-platform/spec.md`: Feature specification with requirements and acceptance scenarios
- `specs/001-shuttle-ops-platform/plan.md`: Technical plan, architecture direction, and iteration strategy
- `specs/001-shuttle-ops-platform/tasks.md`: Dependency-ordered implementation tasks
- `specs/001-shuttle-ops-platform/database-schema.sql`: PostgreSQL schema skeleton for the core domain
- `specs/001-shuttle-ops-platform/contracts/openapi.yaml`: API contract draft
- `specs/001-shuttle-ops-platform/quickstart.md`: Validation flow for the four iterations

## Core Domain Areas

The documented data model covers these core business entities:

- Users and role-based access
- Stops, routes, and route stop ordering
- Vehicles, seat layouts, and trips
- Bookings and passenger seat assignments
- Trip events and notifications
- Cash settlements and bank transfer verification
- Optimization runs and audit logs

## Planned Roles

- `PASSENGER`
- `DRIVER`
- `CASHIER`
- `ACCOUNTANT`
- `ADMIN`
- `MANAGER`

## Getting Started

Because the application code has not been scaffolded yet, the best starting point is the documentation flow below:

1. Read `PRODUCT_SPEC.md` for the overall business context.
2. Read `specs/001-shuttle-ops-platform/spec.md` for functional requirements and user stories.
3. Read `specs/001-shuttle-ops-platform/plan.md` for architecture and delivery structure.
4. Review `specs/001-shuttle-ops-platform/tasks.md` to begin implementation in execution order.
5. Use `specs/001-shuttle-ops-platform/database-schema.sql` and `contracts/openapi.yaml` as the initial backend foundation.

## Planned Development Commands

According to `AGENTS.md`, the baseline validation command set is:

```bash
npm test && npm run lint
```

These commands will become relevant once the frontend and backend workspaces are initialized.

## Next Recommended Steps

1. Create `frontend/` and `backend/` workspaces
2. Initialize NestJS, React, Prisma, and local environment files
3. Convert `database-schema.sql` into Prisma schema and migrations
4. Implement Phase 1 and Phase 2 tasks from `tasks.md`
5. Deliver Iteration 1 first: trip publication, search, seat selection, and booking

## License

No license has been defined yet in this repository.
