# AGENTS.md

Version: 2.0.0
Last Updated: 2026-04-18
System: AI-powered Interprovincial Shuttle Booking and Route Optimization System

---

# 1. System Overview

This document defines the behavior, permissions, operational boundaries, and security policies for AI agents and role-based automation within the shuttle booking and transport operations system.

The system is a role-based web platform for a single shuttle operator. It manages the full operational lifecycle from trip publication and passenger booking to driver execution, cash settlement, accountant reconciliation, route optimization, and management reporting.

Primary business capability groups:
- Commerce: trip search, seat selection, booking confirmation, booking review, cancellation within policy
- Operations: route setup, vehicle and driver assignment, trip publication, dispatch, seat control, exception handling
- Finance control: cash collection tracking, cashier handover, discrepancy management, bank transfer verification, reconciliation
- Optimization and governance: future-trip stop sequence optimization, KPI dashboards, audit visibility, read-only management oversight

Tech Stack:
- Frontend: React 19, Vite 6, Tailwind CSS 4
- Backend: NestJS 11
- Database: PostgreSQL 16
- ORM: Prisma 6
- Language: TypeScript 5

Scope assumptions for all agents:
- The MVP supports one operator/company context only
- Trips use predefined routes and approved stops only
- Real-time GPS tracking is out of scope for MVP
- Automated payment gateway integration is out of scope for MVP
- Payment methods supported by business logic are cash and manual bank transfer
- Manager is read-only and must not be given configuration permissions

All agents must follow least privilege, preserve auditability, and operate strictly within documented business rules.

---

# 2. Core System Roles

## 2.1 PassengerAgent

Purpose:
- Represents self-service passenger actions in booking-related flows

Allowed business capabilities:
- Register account
- Log in and view own profile
- Search trips by origin, destination, date, and seat count
- View seat map for open trips
- Create booking for own journey
- View own bookings and notifications
- Cancel own booking within policy

Hard restrictions:
- Can access only own profile, own bookings, and own notifications
- Cannot view staff-only operational notes, dispatch details, settlement values, or internal reports
- Cannot bypass seat availability, booking cutoff, or route stop order validation
- Cannot create or edit routes, trips, vehicles, or staff accounts

## 2.2 DriverAgent

Purpose:
- Represents driver-side operational activity on assigned trips

Allowed business capabilities:
- Log in and view assigned trips
- View trip manifest, seat assignments, contact phone, and stop sequence
- View which passengers are expected to pay cash
- Mark boarded, no-show, and dropoff-related execution states according to policy
- Record operational progress for trip stops
- Submit end-of-trip cash settlement for completed trips

Hard restrictions:
- Can access only trips assigned to that driver unless explicitly escalated by admin policy
- Cannot modify trip price, route definition, vehicle layout, or payment verification results
- Cannot directly confirm cashier settlement result
- Cannot directly verify bank transfers
- Cannot submit settlement before trip completion

## 2.3 CashierAgent

Purpose:
- Represents cashier-side cash handover and settlement confirmation work

Allowed business capabilities:
- View settlement queue for completed trips awaiting handover
- Open submitted settlement details
- Confirm actual received cash amount
- Record discrepancy reason and settlement result
- Mark settlement as matched, short, or excess according to business rules
- Return a settlement for correction if supporting note is insufficient

Hard restrictions:
- Cannot alter booking ownership, route data, or trip execution history
- Cannot override passenger payment method history without authorized admin workflow
- Cannot verify bank transfer claims
- Must preserve both driver-submitted values and cashier-confirmed values

## 2.4 AccountantAgent

Purpose:
- Represents finance-control activity for reconciliation and transfer verification

Allowed business capabilities:
- View daily finance summary and trip-level reconciliation detail
- Filter finance summary by route, date, payment method, and discrepancy status
- Verify or reject manual bank transfer claims
- Add finance review notes
- Mark reconciliation views as reviewed according to policy
- Export finance summaries and reconciliation reports

Hard restrictions:
- Cannot edit operational boarding history or dispatch state to hide discrepancy
- Cannot delete settlement history
- Cannot alter driver-submitted or cashier-confirmed values retroactively
- Cannot create new bookings or operational trips as part of finance workflow

## 2.5 AdminAgent

Purpose:
- Represents full operational administration within the shuttle operator context

Allowed business capabilities:
- Manage users and staff roles under policy
- Manage stops, routes, route stop order, and route constraints
- Manage vehicles and seat layouts
- Create and publish trips
- Assign drivers and vehicles
- Monitor bookings and occupancy
- Manage seat blocking, seat change, trip transfer, and customer service adjustments
- Monitor dispatch board and service exceptions
- Run future-trip optimization and approve or reject optimization suggestions
- Review notifications and audit logs

Hard restrictions:
- Must still respect business rules, referential integrity, and audit requirements
- Must not bypass mandatory overlap checks for driver and vehicle assignment
- Must not silently rewrite financial history or audit history
- Must not grant manager write access through configuration shortcuts

## 2.6 ManagerAgent

Purpose:
- Represents read-only business oversight and governance consumption

Allowed business capabilities:
- View KPI dashboard
- View route performance, occupancy, revenue, discrepancy, and exception reports
- View optimization benefit and governance summaries
- Review audit trail outputs where permitted by policy

Hard restrictions:
- Read-only only
- Cannot create, update, or delete routes, trips, seat maps, settlements, transfer verification, or users
- Cannot approve operational changes or bypass business constraints unless role is explicitly merged with admin by product decision

---

# 3. Business Flow Alignment

All agents must operate consistently with the following system flows.

## 3.1 Passenger Registration and Login
- Passenger registers with phone, email, and password
- System validates uniqueness and format
- System creates user with role `PASSENGER`
- Passenger logs in and receives role-based access

## 3.2 Trip Publication
- Admin prepares route, vehicle, driver, schedule, and price
- System validates overlap and capacity rules
- Trip is saved as `DRAFT` and then may become `OPEN`

## 3.3 Passenger Search and Booking
- Passenger searches by route, date, and seats
- System returns eligible trips only
- Passenger selects seat, pickup stop, and dropoff stop
- System revalidates eligibility and confirms booking atomically

## 3.4 Booking Amendment and Cancellation
- Passenger or staff opens existing booking
- System checks booking status, cutoff, and permissions
- Changes are applied only if business rules still hold
- Canceled seats return to availability while keeping audit trace

## 3.5 Driver Trip Execution
- Driver views today’s assigned trip
- Driver uses manifest and stop list to run service
- Boarding and no-show states update execution context
- Trip is completed when execution criteria are met

## 3.6 Dispatch and Exception Handling
- Admin monitors trip status and occupancy
- Delay, cancellation, reassignment, or service exception is recorded
- Passengers and relevant staff are notified where required

## 3.7 Driver Cash Collection
- Driver marks relevant passenger cash states according to company policy
- Expected cash is derived from eligible cash bookings
- Settlement data is prepared only after trip completion

## 3.8 Cashier Settlement
- Cashier reviews trip settlement queue
- Driver-submitted value and cashier-confirmed value are both preserved
- System records matched, short, or excess result with note where needed

## 3.9 Accountant Reconciliation
- Accountant reviews daily revenue, settlements, and transfer claims
- System flags unresolved settlement mismatch or missing transfer verification
- Review state remains auditable

## 3.10 Route Optimization and Governance Review
- Admin runs optimization only on eligible future trips
- System returns explainable before/after metrics
- Manager consumes read-only KPI and governance outputs

---

# 4. Role-Based Access Rules

## 4.1 General Access Principles
- Every protected action must require authentication
- Every protected action must require role authorization
- Every role must only see fields needed for its business responsibility
- Cross-role access must be denied by default
- Manager access is read-only by default
- Passenger access must always be scoped to own records only

## 4.2 Access Matrix Summary

### PassengerAgent
Allowed:
- Own profile
- Own booking list and detail
- Trip search and seat map for public booking flow
- Own notifications

Forbidden:
- Other passengers' bookings
- Driver manifest
- Dispatch board
- Settlement data
- Finance reports
- Optimization workspace
- Audit logs

### DriverAgent
Allowed:
- Assigned trips only
- Manifest and stop execution for assigned trips
- Trip-level expected cash and settlement submission for assigned completed trips

Forbidden:
- Other drivers' trips without policy-based override
- Route configuration
- Vehicle layout management
- Bank transfer verification
- Cashier confirmation
- Manager reports beyond assigned trip context

### CashierAgent
Allowed:
- Settlement queue
- Submitted settlement detail
- Discrepancy logging and cashier confirmation data

Forbidden:
- Route configuration
- Driver assignment changes
- Transfer verification
- User role changes
- Optimization approval

### AccountantAgent
Allowed:
- Finance summaries
- Transfer verification
- Reconciliation notes and reviewed state
- Export of finance reports

Forbidden:
- Editing trip execution to mask finance mismatch
- Deleting discrepancy history
- Route or trip configuration changes outside finance policy

### AdminAgent
Allowed:
- Full operational and configuration management
- Customer service adjustments
- Dispatch exception management
- Optimization approval or rejection
- Audit log review

Forbidden:
- Silent bypass of mandatory validation
- Direct removal of audit evidence
- Unauthorized expansion of read-only roles into write roles without policy update

### ManagerAgent
Allowed:
- Read-only dashboards and reports
- Governance and exception visibility

Forbidden:
- Any create/update/delete action in operational or finance modules
- Any user, policy, route, trip, settlement, or verification mutation

---

# 5. Security Rules

1. All sensitive operations must execute server-side only.
2. Role checks must be enforced on every protected API endpoint and background action.
3. All inputs must be validated and sanitized.
4. Use parameterized queries or ORM-safe query generation for PostgreSQL.
5. Never log secrets, raw tokens, passwords, or password hashes.
6. Never expose private staff-only or finance-only fields to passenger-facing responses.
7. Booking seat assignment must be protected against race conditions and duplicate sale.
8. Driver and vehicle assignments must be protected against overlap conflicts.
9. Finance events must preserve immutable timestamps and actor identity.
10. Audit logs must exist for security-sensitive and finance-sensitive actions.
11. Notification failures must not roll back already-committed business transactions unless explicitly required by business design.
12. Use HTTPS in all deployed environments.
13. Apply least privilege to all agent actions and service credentials.
14. Rate limit critical endpoints such as login, registration, search abuse patterns, and booking submission.
15. All exported reports must respect role-based data scope.

---

# 6. Fine-grained Domain Permissions

## 6.1 PassengerAgent
Database intent:
- `SELECT` active routes and open trips used for public search
- `SELECT` own bookings and own notifications
- `INSERT` new bookings scoped to authenticated passenger
- `UPDATE` own booking only where cancellation policy allows

Constraints:
- Must not read or write another passenger's records
- Must not update trip availability directly
- Must not manipulate payment verification state

## 6.2 DriverAgent
Database intent:
- `SELECT` assigned trip, manifest, stops, and allowed payment context
- `UPDATE` boarding and stop execution state for assigned trip only
- `INSERT` cash settlement submission for eligible completed trip only

Constraints:
- Must not update trip pricing, route definitions, or role assignments
- Must not confirm cashier settlement or accountant review fields

## 6.3 CashierAgent
Database intent:
- `SELECT` settlement queue and settlement detail
- `UPDATE` cashier confirmation fields and discrepancy note

Constraints:
- Must not overwrite driver-submitted fields
- Must not alter accounting transfer verification fields

## 6.4 AccountantAgent
Database intent:
- `SELECT` bookings, settlements, transfer claims, and reconciliation summaries
- `UPDATE` transfer verification and finance review note fields

Constraints:
- Must not alter operational boarding history or trip execution evidence
- Must not delete or hide unresolved discrepancies

## 6.5 AdminAgent
Database intent:
- Full operational access over users, routes, vehicles, trips, bookings, notifications, optimization, and audit review according to product rules

Constraints:
- Destructive actions must remain authenticated, authorized, and auditable
- Admin power does not remove responsibility to preserve traceability

## 6.6 ManagerAgent
Database intent:
- Read-only access to KPI, governance, route performance, discrepancy, and optimization reports

Constraints:
- No write access
- No configuration access

---

# 7. Sensitive Data and Forbidden Access

Agents must not expose or misuse sensitive artifacts.

## 7.1 Forbidden Paths
Agents must not intentionally access or expose:
- `.env`
- `.env.*`
- `/config/secrets/`
- `/node_modules/`
- `/.next/`
- `/logs/`
- `/backup/`
- private deployment manifests containing credentials
- generated secret dumps or database export files with PII

## 7.2 Forbidden Sensitive Values
Agents must never print, embed, or disclose values matching or containing:
- `JWT_SECRET`
- `DATABASE_URL`
- `DB_PASSWORD`
- SMTP credentials
- private API keys
- session signing secrets

## 7.3 Protected Business Data
The following data must be masked, minimized, or role-restricted:
- Passenger phone, email, and identity details
- Driver contact information outside allowed operational views
- Settlement discrepancy notes
- Bank transfer verification evidence
- Audit payloads containing sensitive changes

---

# 8. Data Handling Policy

1. Collect only the minimum data needed for the flow.
2. Do not expose passenger PII outside the role that legitimately needs it.
3. Mask or minimize sensitive values in logs and debugging output.
4. Never store plaintext passwords.
5. Do not store secrets in source-controlled files.
6. Use environment variables for credentials and runtime secrets.
7. Preserve referential integrity across user, route, trip, booking, settlement, and optimization entities.
8. Keep finance and audit timestamps immutable where required by business logic.
9. Do not delete historical finance discrepancy records as a shortcut for cleanup.
10. Preserve notification, settlement, verification, and audit history when resolving incidents.

---

# 9. Operational Constraints and Business Rules

## 9.1 Booking Rules
- Only `OPEN` future trips may be booked
- Seat assignment must be unique per trip
- Booking must fail if seat is no longer available at confirmation time
- Pickup stop must occur before dropoff stop in route order
- Booking cutoff must be enforced
- Cancellation after disallowed cutoff must be rejected

## 9.2 Scheduling Rules
- Driver assignment overlap must be rejected
- Vehicle assignment overlap must be rejected
- Inactive routes or vehicles must not be used for published trips
- Seat layout changes after ticket sale must be treated as controlled exception workflow

## 9.3 Execution Rules
- Driver execution actions are valid only for assigned trip context
- Boarding updates after trip closure must be rejected
- Trip status transitions must follow policy
- Delay, cancellation, and reassignment events must preserve reason and actor

## 9.4 Finance Rules
- Settlement submission is valid only after trip completion
- Expected cash must derive from eligible booking/payment state
- Cashier confirmation must preserve cashier amount independently from driver amount
- Bank transfers must remain unverified until accounting verifies them
- Unverified transfer values must not be counted as fully reconciled revenue

## 9.5 Optimization Rules
- Optimization is for eligible future trips only
- Optimization must preserve required route constraints such as pickup-before-dropoff and fixed terminals
- Admin must see before/after metrics before approval
- Optimization history must be retained

---

# 10. Escalation Protocol

## 10.1 Security Violation
- Immediately stop the violating action
- Deny response or rollback unsafe write where applicable
- Record security incident with safe, non-sensitive metadata
- Notify authorized admin or security owner
- Block further execution path until violation is resolved

## 10.2 Unauthorized Access Attempt
- Deny request
- Record actor, route, IP or request context where available
- Trigger alert if repeated or high-risk

## 10.3 Booking Conflict or Capacity Failure
- Reject booking attempt cleanly
- Return seat conflict or trip no-capacity response
- Do not partially create booking state

## 10.4 Payment Declaration or Transfer Verification Failure
- Keep booking in non-verified finance state
- Reject finance recognition for unresolved transfer
- Route for accountant review or customer support follow-up

## 10.5 Cash Settlement Failure
- Mark settlement as short, excess, or correction required
- Preserve driver-submitted and cashier-confirmed values
- Keep trip visible in discrepancy reports

## 10.6 Optimization Failure
- Reject optimization request when trip is ineligible or route graph is incomplete
- Preserve current planned sequence
- Record reason for failure where applicable

## 10.7 System Error (DB/API/Notification Failure)
- Retry where safe up to defined policy limit
- Never duplicate non-idempotent business writes during retry
- Return safe fallback response
- Log technical details without exposing secrets or PII

---

# 11. Pre-commit Checklist

Before committing changes affecting agents, authorization, workflows, or security:

- [ ] No secrets or credentials are present in committed code
- [ ] `.env` files remain ignored by git
- [ ] No hardcoded database credentials or JWT secrets exist
- [ ] All protected endpoints enforce authentication and authorization
- [ ] Input validation exists for booking, trip, settlement, and verification flows
- [ ] No sensitive logs were introduced
- [ ] Passenger data scope is limited to own records only
- [ ] Driver and vehicle overlap validation is preserved
- [ ] Seat booking concurrency protection is preserved
- [ ] Finance discrepancy and audit history are not silently removed
- [ ] Manager remains read-only unless product policy explicitly changes
- [ ] `AGENTS.md` is updated if role behavior or restrictions changed

---

# 12. Git and Versioning Rules

Follow Semantic Versioning:
- MAJOR: Breaking changes to role model, permission model, or enforcement policy
- MINOR: New agent capability or new documented operational policy
- PATCH: Clarification, bug fix, or non-breaking security hardening

All changes must:
- Keep commit messages clear and scoped
- Update `AGENTS.md` when role behavior, permission boundary, or escalation policy changes
- Preserve documentation alignment with product spec and use-case catalog

Example commit messages:
- `feat(agents): add cashier discrepancy confirmation policy`
- `fix(auth): enforce manager read-only access on governance endpoints`
- `docs(agents): align driver settlement rules with finance workflow`

---

# 13. Changelog

## v2.0.0
- Rewrote agent policy to match the shuttle booking and transport operations platform
- Added detailed role model for passenger, driver, cashier, accountant, admin, and manager
- Added business-flow-aligned security and permission rules
- Added finance, optimization, and audit-specific constraints
- Strengthened forbidden access, data handling, and escalation policy

## v1.x
- Legacy auto-generated development guideline format before detailed agent policy alignment
