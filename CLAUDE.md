# CLAUDE.md

Version: 1.2.0
Last Updated: 2026-04-18
System: AI-powered Interprovincial Shuttle Booking and Route Optimization System

## 1. Project Context

This repository defines a role-based web platform for a single shuttle operator.
The system covers the full business lifecycle from trip publication and passenger booking to driver execution, cash settlement, accountant reconciliation, route optimization, and management reporting.

This is not a marketplace and not a generic transport demo.
It is an operations-focused system for one operator with predefined routes, approved stops, controlled seat inventory, finance traceability, and role-restricted visibility.

Primary business capabilities:
- Commerce: trip search, seat selection, booking confirmation, booking review, cancellation within policy
- Operations: route setup, vehicle and driver assignment, trip publication, dispatch, seat control, exception handling
- Finance control: cash collection tracking, cashier handover, discrepancy management, manual bank transfer verification, reconciliation
- Optimization and governance: future-trip stop sequence optimization, KPI dashboards, audit visibility, read-only management oversight

Core stack:
- Frontend: React 19, Vite 6, Tailwind CSS 4
- Backend: NestJS 11
- Database: PostgreSQL 16
- ORM: Prisma 6
- Language: TypeScript 5

## 2. Authoritative References

When coding or reviewing, use these documents as source of truth:
- `AGENTS.md`
- `PRODUCT_SPEC.md`
- `specs/001-shuttle-ops-platform/spec.md`
- `specs/001-shuttle-ops-platform/business-flows.md`
- `specs/001-shuttle-ops-platform/data-model.md`
- `specs/001-shuttle-ops-platform/use-cases.md`
- `specs/001-shuttle-ops-platform/contracts/openapi.yaml`

Priority order when there is ambiguity:
1. `AGENTS.md`
2. feature spec and business flows
3. product spec
4. diagrams and supporting docs

Do not invent new business actors or new permission models unless the repository documentation is intentionally updated.

## 3. Official Roles and System Scope

The system role model for MVP is exactly:
- `PASSENGER`
- `DRIVER`
- `CASHIER`
- `ACCOUNTANT`
- `ADMIN`
- `MANAGER`

Important scope rules:
- One operator/company context only
- Trips use predefined routes and approved stops only
- Real-time GPS tracking is out of scope for MVP
- Automated payment gateway integration is out of scope for MVP
- Payment methods are cash and manual bank transfer
- Manager is strictly read-only
- Optimization applies only to eligible future trips

Do not replace these roles with generic actors such as `Customer`, `Support Staff`, or `Operator` unless product documents are changed everywhere consistently.
If business language needs a user-facing label, map it to the documented system role instead of creating a parallel role model.

## 4. Architecture Diagram (Text)

High-level runtime architecture:
- `React 19 + Vite 6 + Tailwind CSS 4 frontend`
- `NestJS 11 API and business services`
- `Prisma 6 data access layer`
- `PostgreSQL 16 primary database`

Text architecture flow:
- Passenger and staff clients use the web frontend
- Frontend calls authenticated and role-scoped HTTP APIs
- NestJS modules enforce authentication, authorization, validation, and business rules
- Prisma persists data to PostgreSQL with transactional protection for critical flows
- Notifications, audit records, settlement records, and optimization results are stored as part of business workflows
- Reporting and governance views read from operational and finance data with role-based filtering

Recommended logical module split:
- `Auth and Identity`
- `Users and Roles`
- `Stops and Routes`
- `Vehicles and Seat Layouts`
- `Trips and Dispatch`
- `Bookings and Passenger Seats`
- `Driver Execution`
- `Cash Settlements`
- `Bank Transfer Verification and Reconciliation`
- `Optimization`
- `Notifications`
- `Audit and Reports`

High-risk write paths that need strong backend enforcement:
- booking confirmation and seat reservation
- trip publication and assignment overlap validation
- boarding and trip execution updates
- driver settlement submission
- cashier confirmation
- accountant transfer verification
- optimization approval and trip stop resequencing

## 5. Core Domain Model

The main bounded areas are:
- Identity and authorization
- Transport master data and scheduling
- Booking and trip execution
- Finance and reconciliation
- Optimization, notification, and audit support

Key entities:
- `User`
- `Stop`
- `Route`
- `RouteStop`
- `StopTravelMatrix`
- `Vehicle`
- `Trip`
- `TripStop`
- `Booking`
- `BookingPassenger`
- `TripEvent`
- `CashSettlement`
- `BankTransferVerification`
- `OptimizationRun`
- `Notification`
- `AuditLog`

Key modeling constraints:
- Seat uniqueness is enforced per trip
- Pickup and dropoff are stored per booked passenger seat record
- Booking status, passenger boarding status, payment status, trip status, and settlement status are separate concepts
- Finance and audit history must be preserved instead of overwritten
- Derived totals must remain explainable from stored source data

## 6. Business Rules That Must Hold

### 6.1 Booking

- Only `OPEN` future trips may be booked
- Seat assignment must be unique per trip
- Seat availability must be revalidated atomically at confirmation time
- Pickup stop must occur before dropoff stop in route order
- Booking cutoff must be enforced
- Cancellation after policy cutoff must be rejected
- Canceling a booking must release seats without deleting history
- Passenger data access must always be scoped to the authenticated passenger's own records

### 6.2 Scheduling

- Driver assignment overlap must be rejected
- Vehicle assignment overlap must be rejected
- Inactive routes or vehicles must not be used for published trips
- Capacity must stay consistent with the vehicle layout and sold seats
- Seat layout changes after sales are controlled exception workflows, not casual edits

### 6.3 Execution

- Driver actions are valid only for assigned trip context unless explicit policy says otherwise
- Boarding or stop execution updates after trip closure must be rejected
- Trip status transitions must follow policy
- Delay, cancellation, reassignment, and exception actions must preserve reason and actor

### 6.4 Finance

- Driver settlement submission is valid only after trip completion
- Expected cash must derive from eligible booking and payment state
- Driver-submitted and cashier-confirmed amounts must both be stored
- Cashier must not overwrite driver-submitted values
- Manual bank transfers are not recognized as verified revenue until accountant verification
- Unresolved discrepancies must remain visible in reconciliation outputs
- Finance timestamps and actor identity must remain auditable

### 6.5 Optimization and Governance

- Optimization is for eligible future trips only
- Pickup-before-dropoff and fixed terminal constraints must be preserved
- Admin must see before/after metrics before applying optimized sequence
- Optimization history must be retained
- Manager access is read-only only

## 7. Role Boundaries

### 7.1 PASSENGER

Allowed:
- Register account
- Log in and view own profile
- Search trips by origin, destination, date, and seat count
- View seat map for open trips
- Create booking for own journey
- View own bookings and notifications
- Cancel own booking within policy

Forbidden:
- Accessing other passengers' data
- Accessing staff-only operational notes, dispatch details, settlement values, finance reports, optimization workspace, or audit logs
- Creating or editing routes, trips, vehicles, or staff accounts
- Bypassing seat availability, booking cutoff, or route-order validation

### 7.2 DRIVER

Allowed:
- View assigned trips
- View trip manifest, seat assignments, stop sequence, and allowed operational notes
- View expected cash context for assigned trips
- Mark boarded, no-show, dropped-off, and stop execution states according to policy
- Submit end-of-trip cash settlement for completed trips

Forbidden:
- Accessing unrelated trips by default
- Modifying trip price, route definition, vehicle layout, payment verification, or cashier confirmation state
- Submitting settlement before trip completion

### 7.3 CASHIER

Allowed:
- View settlement queue for completed trips awaiting handover
- Open submitted settlement details
- Confirm actual received cash amount
- Record discrepancy reason and settlement result
- Return settlement for correction if policy allows

Forbidden:
- Altering booking ownership, route data, or trip execution history
- Verifying bank transfer claims
- Overwriting driver-submitted settlement values
- Rewriting payment history outside authorized workflow

### 7.4 ACCOUNTANT

Allowed:
- View daily finance summary and trip-level reconciliation detail
- Filter finance summary by route, date, payment method, and discrepancy status
- Verify or reject manual bank transfer claims
- Add finance review notes
- Mark reconciliation views as reviewed
- Export finance summaries and reconciliation reports

Forbidden:
- Editing operational history to hide discrepancy
- Deleting settlement history
- Retroactively altering driver-submitted or cashier-confirmed values
- Creating bookings or trips as part of finance workflow

### 7.5 ADMIN

Allowed:
- Manage users and staff roles under policy
- Manage stops, routes, route stop order, and route constraints
- Manage vehicles and seat layouts
- Create and publish trips
- Assign drivers and vehicles
- Monitor bookings and occupancy
- Manage seat blocking, seat change, trip transfer, and operational exception workflows
- Monitor dispatch board and notifications
- Run future-trip optimization and approve or reject suggestions
- Review audit logs

Forbidden:
- Silently bypassing mandatory overlap checks
- Silently rewriting financial history or audit history
- Granting manager write access through shortcuts or configuration leakage

### 7.6 MANAGER

Allowed:
- View KPI dashboard
- View route performance, occupancy, revenue, discrepancy, and exception reports
- View optimization benefit and governance summaries
- Review permitted audit outputs in read-only mode

Forbidden:
- Any create, update, or delete action in operational, finance, user, route, trip, settlement, or verification modules
- Approving operational changes unless the documented product model changes

## 8. Security Rules for Assistants

Assistants must preserve these constraints:
- All sensitive operations must execute server-side only
- Every protected endpoint and background action must enforce authentication and authorization
- All external inputs must be validated and sanitized
- Use ORM-safe or parameterized database access
- Never log secrets, raw tokens, passwords, or password hashes
- Never expose finance-only or staff-only fields to passenger-facing responses
- Preserve concurrency protection for seat booking
- Preserve overlap protection for driver and vehicle assignments
- Preserve audit logging for security-sensitive and finance-sensitive actions
- Exported reports must honor role-based visibility
- Notification failure must not roll back committed business state unless explicitly designed to do so

Sensitive files and values must not be exposed:
- `.env`
- `.env.*`
- `config/secrets/`
- `node_modules/`
- `.next/`
- `logs/`
- `backup/`
- deployment manifests with credentials
- generated dumps with PII or secrets
- `JWT_SECRET`
- `DATABASE_URL`
- `DB_PASSWORD`
- SMTP credentials
- private API keys
- signing secrets

## 9. Security Filtering Rules

Assistants must apply security filtering consistently across API design, query shape, DTO mapping, exports, logs, and UI data access.

Required filtering principles:
- Filter fields by role and business need, not by implementation convenience
- Passenger-facing responses must exclude staff-only, finance-only, settlement-only, and audit-only fields
- Driver-facing responses must include only assigned-trip operational data needed to execute service
- Cashier-facing responses must include settlement data required for handover but must not expose unrelated verification or admin-only data
- Accountant-facing responses may include reconciliation and verification detail but must not expose unnecessary operational or credential data
- Manager-facing responses must remain read-only and should prefer aggregate, reporting, and governance outputs over mutation-capable detail payloads
- Admin responses may be broader but must still respect least privilege and sensitive-data minimization
- Logs, exports, and debug output must follow the same role-based filtering expectations as API responses
- Mask, minimize, or omit passenger PII when full detail is not necessary for the current action
- Never expose raw secrets, internal tokens, password material, or sensitive audit payloads to unauthorized roles

Filtering implementation expectations:
- Query only the fields needed for the current role and use case where practical
- Do not rely only on frontend hiding for sensitive-field protection
- Avoid shared DTOs that leak superset data to multiple roles
- Keep export schemas and report payloads aligned with the same permission model as the application

## 10. Code Patterns and Anti-patterns

Preferred code patterns:
- Role-based authorization enforced server-side on every protected write and sensitive read
- Transactional booking confirmation that revalidates seat availability at write time
- Explicit role-scoped DTOs or serializers for passenger, driver, cashier, accountant, admin, and manager use cases
- Separate status models for trip lifecycle, booking lifecycle, passenger boarding state, payment state, and settlement state
- Immutable or append-preserving finance and audit records
- Service-layer business validation for route order, assignment overlap, settlement eligibility, and optimization eligibility
- Queries that fetch only fields required by the current role and flow
- Audit recording for security-sensitive and finance-sensitive actions
- Clear domain naming based on routes, trips, bookings, passengers, settlements, reconciliation, and optimization

Anti-patterns to avoid:
- Frontend-only permission enforcement
- One shared "admin-like" data payload used for all roles
- Merging trip status, booking status, payment status, and boarding status into one generalized status field
- Blind overwrite of driver-submitted or cashier-confirmed finance values
- Returning full passenger PII to roles that only need aggregate or operational subsets
- Skipping transactions on concurrency-sensitive booking flows
- Treating manager as an implicit admin
- Using hidden UI controls as the primary security mechanism
- Writing business logic that bypasses audit history for convenience
- Generic CRUD abstractions that erase important business rules

## 11. Coding Rules for This Repository

### 11.1 General

- Use clear domain names from the shuttle system, not vague CRUD names
- Keep core business validation on the backend, even if the frontend also validates
- Keep authorization separate from UI convenience logic
- Preserve auditability for finance, dispatch, role, and policy-sensitive changes
- Prefer explicit enums and documented status transitions
- Keep source-of-truth values separate from derived summaries
- Make changes that remain traceable to business flows and use cases

Do not:
- Treat `MANAGER` as admin-lite
- Merge booking status, payment status, boarding status, and trip status into one field
- Implement sensitive constraints only in the frontend
- Replace immutable finance history with destructive updates
- Return oversized response objects that leak cross-role data

### 11.2 Backend

- Enforce permission checks in guards, policies, or service-level authorization
- Revalidate booking and settlement conditions at write time
- Use transactions for booking confirmation and other multi-write critical flows
- Protect concurrency-sensitive operations such as seat reservation and scheduling overlap
- Preserve actor identity and timestamps on sensitive changes
- Return explicit business-rule errors for invalid actions
- Keep finance calculations reproducible from stored state

### 11.3 Frontend

- Reflect true role boundaries in routing, data fetching, and UI actions
- Do not surface forbidden actions to unauthorized roles unless there is a strong documented reason
- Use shuttle-domain wording instead of generic SaaS wording
- Clearly distinguish trip status, payment status, booking status, and settlement state in UI
- Keep passenger and staff screens responsive and practical
- Keep manager dashboards and governance views read-only

### 11.4 API and Schema

- Keep route grouping aligned with role-oriented API structure
- Return only fields needed for the caller's role
- Validate IDs, status transitions, route-order assumptions, and date constraints
- Scope self-service endpoints to the authenticated passenger
- Preserve referential integrity across user, route, trip, booking, settlement, verification, optimization, notification, and audit records
- Preserve unique and exclusion constraints that prevent seat duplication and scheduling overlap

## 12. Known Bugs and Workarounds

Current repository state:
- No confirmed repo-specific bug list is documented yet in the checked-in specs
- The codebase currently appears documentation-heavy, so some implementation details may not yet exist in code

High-risk areas to treat as likely failure points until proven otherwise by implementation and tests:
- seat booking concurrency and duplicate-sale protection
- driver and vehicle overlap validation
- role-based field leakage in APIs, exports, and dashboards
- preserving both driver-submitted and cashier-confirmed settlement values
- preventing unverified bank transfers from appearing as reconciled revenue
- maintaining manager read-only boundaries in backend enforcement, not just UI

Recommended workarounds during implementation and review:
- Always re-check concurrency-sensitive and permission-sensitive flows with explicit tests or manual verification
- Prefer role-specific DTOs and explicit field selection over broad entity serialization
- Add transactional protection before assuming booking writes are safe
- Validate settlement and reconciliation outputs against source booking and payment records
- Treat dashboard and report payloads as sensitive surfaces that need the same filtering rigor as transactional APIs
- If a documented business rule is not yet implemented in code, note it explicitly rather than assuming it exists

## 13. Review Checklist

Before changing code, verify:
- The relevant role and business flow are understood
- The request does not conflict with `AGENTS.md`
- The change does not expand MVP scope unintentionally
- Sensitive data exposure risk is understood
- Concurrency and audit implications are considered for write paths

While implementing, verify:
- Authorization is enforced server-side
- Validation exists for external inputs
- Booking, assignment, execution, and settlement logic preserve business rules
- API responses and DTOs are scoped by role
- Security filtering is applied consistently across queries, DTOs, exports, and logs
- Logs do not expose secrets or excess PII
- Finance and audit history are preserved rather than destructively rewritten

Before finalizing, verify:
- The change aligns with `AGENTS.md` and the project specs
- No secrets or credentials were introduced
- Passenger data remains self-scoped where required
- Manager remains read-only
- Driver and vehicle overlap protection is preserved
- Seat booking race-condition protection is preserved
- Finance discrepancy and audit history remain visible and auditable
- Relevant tests or validation steps were run where feasible
- `AGENTS.md` is updated if permissions or role behavior changed
- `CLAUDE.md` is updated if assistant guidance should change

## 14. Version Control Rules

Assistants must follow these version control rules:
- Preserve existing user changes in a dirty worktree unless explicitly asked to modify them
- Never revert unrelated changes that were not made for the current task
- Never use destructive commands such as `git reset --hard`, `git checkout --`, or history-rewriting shortcuts unless explicitly requested and approved
- Prefer non-interactive git commands over interactive flows
- Keep commits clear, scoped, and consistent with the repository's semantic versioning guidance
- Update `AGENTS.md` when role behavior, permission boundaries, or escalation policy changes
- Update `CLAUDE.md` when assistant guidance, security filtering expectations, or repository-specific coding policy changes
- Keep commit messages domain-specific and traceable to the change intent

Semantic versioning expectations for policy and documentation changes:
- `MAJOR`: breaking changes to role model, permission model, or enforcement policy
- `MINOR`: new assistant capability guidance, new documented operational policy, or non-breaking expansion of role-aware behavior
- `PATCH`: clarifications, wording fixes, bug fixes, and non-breaking security hardening

Example commit message styles:
- `feat(agents): add cashier discrepancy confirmation policy`
- `fix(auth): enforce manager read-only access on governance endpoints`
- `docs(claude): add architecture text, code patterns, and known-risk guidance`

## 15. Assistant Working Style

Assistants in this repository should:
- Read the relevant specs before implementing non-trivial changes
- Stay grounded in the documented shuttle operations model
- Make the smallest correct change that fully satisfies the request
- Preserve unrelated user changes in a dirty worktree
- Avoid destructive git commands unless explicitly requested
- Escalate when a request would break role boundaries, security policy, finance traceability, or auditability

The assistant's responsibility is not only to make code compile.
The assistant must help keep the repository aligned with the documented shuttle booking, operations, finance, and governance model.
