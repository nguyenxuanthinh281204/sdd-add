# Feature Specification: Shuttle Operations Platform

**Feature Branch**: `001-shuttle-ops-platform`  
**Created**: 2026-04-15  
**Status**: Draft  
**Input**: User description: "Expand the AI shuttle booking and transport operations system into a full product specification with about 200 use cases split across 4 iterations, including features, business flows, ERD, database schema, and implementation planning artifacts"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Passenger Booking and Core Scheduling (Priority: P1)

Passengers and operations staff need a dependable booking and trip publication
flow so the company can sell seats without double-booking and operate scheduled
shuttle trips on predefined routes.

**Why this priority**: This is the first revenue-generating slice. Without trip
publication, search, seat selection, and booking confirmation, the platform does
not provide business value.

**Independent Test**: Can be fully tested by creating route and trip master
data, publishing an open trip, registering a passenger, selling seats, and
verifying that the seat map and booking record update correctly.

**Acceptance Scenarios**:

1. **Given** an admin has created a route, vehicle, and trip, **When** a
   passenger searches by origin, destination, date, and seats, **Then** the
   system shows only eligible trips with remaining capacity.
2. **Given** a trip has available seats, **When** a passenger selects seats and
   confirms a booking, **Then** the system reserves those seats atomically and
   issues a booking code.
3. **Given** two users choose the same seat concurrently, **When** both submit,
   **Then** only one booking succeeds and the other receives a seat conflict
   response.

---

### User Story 2 - Dispatch, Driver, and Trip Execution (Priority: P2)

Operations staff and drivers need execution tools to run trips, manage boarding,
track trip statuses, and handle service exceptions such as delays, no-shows, and
seat changes.

**Why this priority**: Once bookings exist, the business needs operational
execution. This story turns scheduled data into day-of-service control.

**Independent Test**: Can be tested by assigning a driver to a published trip,
opening the driver view, boarding passengers, marking progress across stops, and
closing the trip with trip status and passenger manifest updates.

**Acceptance Scenarios**:

1. **Given** a driver is assigned to today's trip, **When** the driver logs in,
   **Then** the system shows the trip manifest, route stops, pickup sequence,
   and passenger payment expectations.
2. **Given** passengers are boarding, **When** the driver marks boarded and
   no-show states, **Then** the manifest and operational counters update.
3. **Given** a trip is delayed or canceled, **When** the dispatcher updates the
   trip status, **Then** passengers and relevant staff receive notifications.

---

### User Story 3 - Cash Settlement and Financial Reconciliation (Priority: P3)

Drivers, cashiers, accountants, and managers need the system to reflect how
money is actually collected and reconciled so that revenue records match
operations.

**Why this priority**: Manual cash handling is a core real-world process for
interprovincial shuttle services. Financial control is a business requirement,
not a secondary add-on.

**Independent Test**: Can be tested by completing a cash-based trip, having the
driver submit expected and actual cash, cashier confirmation, and accountant
review of daily discrepancies and verified transfers.

**Acceptance Scenarios**:

1. **Given** a completed cash trip, **When** the driver submits a settlement,
   **Then** the system records expected amount, actual handover amount, and
   discrepancy status.
2. **Given** a cashier receives less cash than expected, **When** the cashier
   confirms the settlement, **Then** the discrepancy remains visible in the
   reconciliation report.
3. **Given** bookings include bank transfers and cash, **When** the accountant
   opens a daily report, **Then** the system groups revenue by payment method
   and flags unverified or unreconciled items.

---

### User Story 4 - Optimization, Analytics, and Governance (Priority: P4)

Admins and managers need explainable route optimization, KPI reporting,
exception visibility, and governance controls to improve planning and supervise
the business over time.

**Why this priority**: This story improves efficiency and management quality
after the transaction and operational backbone is in place.

**Independent Test**: Can be tested by loading completed and scheduled trip
data, running optimization on a future trip, reviewing KPI dashboards, and
verifying role-limited access to governance reports.

**Acceptance Scenarios**:

1. **Given** a future trip has active bookings, **When** an admin runs route
   optimization, **Then** the system returns an explainable suggested stop
   sequence with before/after metrics.
2. **Given** the manager opens the dashboard, **When** route, date, and payment
   filters are applied, **Then** operational and revenue metrics refresh
   correctly.
3. **Given** a non-manager user opens a governance report without permission,
   **When** access is checked, **Then** the request is rejected.

### Edge Cases

- Booking is attempted after cutoff time.
- Passenger pickup stop equals dropoff stop.
- Driver or vehicle is assigned to overlapping trips.
- Seat layout is changed after tickets have already been sold.
- Notification delivery fails after a successful booking transaction.
- Trip is canceled after seats have been sold but before boarding.
- Driver submits settlement before trip completion.
- Cashier confirms a settlement that differs from the driver's submitted amount.
- Bank transfer is declared by passenger but never verified by accounting.
- Optimization is requested for a trip with no bookings or incomplete stop graph.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST support roles `PASSENGER`, `DRIVER`, `CASHIER`,
  `ACCOUNTANT`, `ADMIN`, and `MANAGER`.
- **FR-002**: The system MUST allow passengers to self-register and log in.
- **FR-003**: The system MUST allow admins to create and manage staff accounts.
- **FR-004**: The system MUST enforce role-based access on all protected flows.
- **FR-005**: The system MUST manage routes, approved stops, and route stop
  ordering.
- **FR-006**: The system MUST manage vehicle records and seat layouts.
- **FR-007**: The system MUST let admins publish trips with route, schedule,
  vehicle, driver, capacity, and price.
- **FR-008**: The system MUST prevent overlapping driver assignments.
- **FR-009**: The system MUST prevent overlapping vehicle assignments.
- **FR-010**: The system MUST allow passengers to search trips by route, date,
  and requested seat count.
- **FR-011**: The system MUST display a seat map per trip.
- **FR-012**: The system MUST reserve seats atomically during booking.
- **FR-013**: The system MUST generate a unique booking code.
- **FR-014**: The system MUST store passenger-level pickup and dropoff stop data
  for each booked seat.
- **FR-015**: The system MUST support booking statuses including draft,
  confirmed, canceled, boarded, completed, and no-show at seat level where
  relevant.
- **FR-016**: The system MUST support payment method values at least for cash
  and manual bank transfer.
- **FR-017**: The system MUST support booking cancellation rules with cutoff
  validation.
- **FR-018**: The system MUST create notification records for booking and trip
  events.
- **FR-019**: The system MUST provide driver manifest and stop sequence views.
- **FR-020**: The system MUST let drivers mark boarding, no-show, and partial
  trip execution events according to permission rules.
- **FR-021**: The system MUST allow dispatchers or admins to update trip
  statuses across draft, open, full, closed, in-progress, completed, and
  canceled states.
- **FR-022**: The system MUST record trip-level operational notes and exception
  reasons.
- **FR-023**: The system MUST let drivers submit collected cash summaries for
  completed trips.
- **FR-024**: The system MUST calculate expected cash from eligible paid cash
  bookings.
- **FR-025**: The system MUST let cashiers confirm received cash and record
  discrepancy notes.
- **FR-026**: The system MUST allow accountants to verify bank transfer claims.
- **FR-027**: The system MUST generate daily reconciliation views by payment
  method and settlement status.
- **FR-028**: The system MUST preserve discrepancy history for review.
- **FR-029**: The system MUST provide dashboards for occupancy, bookings,
  revenue, route performance, and exception counts.
- **FR-030**: The system MUST support route optimization for future trips using
  approved stops and booking demand.
- **FR-031**: The system MUST show before/after optimization metrics before an
  optimized stop order is applied.
- **FR-032**: The system MUST record optimization run history.
- **FR-033**: The system MUST support audit logging for security-sensitive and
  financially sensitive actions.
- **FR-034**: The system MUST expose printable or exportable manifests and daily
  finance summaries for demo and operations use.
- **FR-035**: The system MUST provide search and filter tools for bookings,
  trips, settlements, and reports.
- **FR-036**: The system MUST distinguish read-only manager access from admin
  configuration access.
- **FR-037**: The system MUST support exception workflows for seat change,
  passenger transfer, delayed trip, and canceled trip handling.
- **FR-038**: The system MUST maintain referential integrity between route,
  trip, booking, settlement, and reporting records.
- **FR-039**: The system MUST support one primary operator/company context for
  MVP and MUST NOT require marketplace behavior.
- **FR-040**: The system MUST include a detailed use-case catalog and iteration
  mapping for planning traceability.

### Key Entities *(include if feature involves data)*

- **User**: Person who accesses the system; has role, status, contact
  information, and audit fields.
- **Route and Stop**: Defines approved travel corridors and stop order.
- **Vehicle and Seat Layout**: Defines transport capacity and seat identity.
- **Trip and Trip Stop**: Scheduled service instance and its operational stop
  plan.
- **Booking and Booking Seat**: Commercial reservation record and its seat-level
  passenger movement data.
- **Notification**: Business event sent to a user or staff member.
- **Cash Settlement**: Trip-level cash handover between driver and cashier.
- **Bank Transfer Verification**: Accounting verification record for manual
  transfer payment.
- **Optimization Run**: Explainable route optimization record with metrics.
- **Audit Log**: Traceable record of sensitive changes and actor actions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A passenger can complete the core search-to-booking flow in under
  3 minutes using seeded demo data.
- **SC-002**: The system rejects duplicate seat reservations under concurrency
  in 100 percent of tested booking race scenarios.
- **SC-003**: Operations staff can create and publish a trip in under 3 minutes.
- **SC-004**: Drivers can access manifest and settlement information for today's
  trip in under 10 seconds after login.
- **SC-005**: Daily reconciliation identifies all trips with settlement
  mismatch, missing transfer verification, or missing cash confirmation.
- **SC-006**: Route optimization returns a suggested stop sequence within
  10 seconds for normal demo data.
- **SC-007**: The product documentation covers approximately 200 use cases
  organized across four implementation iterations.
- **SC-008**: Each iteration has at least one independently demonstrable
  business outcome and acceptance validation path.

## Assumptions

- The system is built for a single operator and not a multi-tenant marketplace.
- The primary delivery target is a responsive web application.
- Online payment gateway integration remains out of scope in this version.
- GPS tracking, live traffic rerouting, and automated refund handling remain out
  of scope.
- Use case details are maintained in `use-cases.md` and business flows are
  maintained in `business-flows.md`.
- Detailed ERD and schema live in `data-model.md` and `database-schema.sql`.
- The four implementation iterations are:
  - Iteration 1: Core booking and scheduling foundation
  - Iteration 2: Dispatch and trip execution
  - Iteration 3: Finance, settlement, and reconciliation
  - Iteration 4: Optimization, analytics, and governance
