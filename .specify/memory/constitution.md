<!--
Sync Impact Report
- Version change: 0.0.0 -> 1.0.0
- Modified principles:
  - Placeholder Principle 1 -> Domain-First Documentation
  - Placeholder Principle 2 -> Database-First Design
  - Placeholder Principle 3 -> Secure and Auditable Operations
  - Placeholder Principle 4 -> Iterative Delivery in Independent Slices
  - Placeholder Principle 5 -> Operational Realism Over Demo Fiction
- Added sections:
  - Project Constraints
  - Delivery Workflow
- Removed sections:
  - None
- Templates requiring updates:
  - ✅ reviewed /media/thinh/New Volume/AIShuttleBookingSystem/.specify/templates/spec-template.md
  - ✅ reviewed /media/thinh/New Volume/AIShuttleBookingSystem/.specify/templates/plan-template.md
  - ✅ reviewed /media/thinh/New Volume/AIShuttleBookingSystem/.specify/templates/tasks-template.md
- Follow-up TODOs:
  - None
-->

# AIShuttleBookingSystem Constitution

## Core Principles

### Domain-First Documentation

Every major feature MUST be described in business language before implementation
details are introduced. Product specifications, use cases, business flows, and
acceptance scenarios MUST identify real actors, operational constraints, and
outcomes that can be reviewed by non-technical stakeholders.

Rationale: This project models a transport business with multiple operational
roles. If the domain model is vague, later technical artifacts will drift.

### Database-First Design

Any feature that creates or changes business data MUST define its entities,
relationships, state transitions, and integrity rules before implementation.
ERD, schema notes, and validation constraints MUST exist before task generation
for booking, trip, finance, or reporting workflows.

Rationale: Booking, seat allocation, cash settlement, and reconciliation are
data-critical flows where weak schema design creates downstream defects.

### Secure and Auditable Operations

Authentication, authorization, financial handling, and administrative actions
MUST be designed with auditability. Sensitive actions MUST be attributable to a
role and, where relevant, a person, timestamp, and status transition. Passenger
privacy and financial discrepancy records MUST not be exposed outside allowed
roles.

Rationale: The system includes operational finance and role-based workflows, so
security and traceability are business requirements, not optional hardening.

### Iterative Delivery in Independent Slices

Planning and implementation MUST be divided into independently valuable slices.
Each iteration MUST produce a demonstrable business capability that can be
tested on its own. Tasks MUST map back to user stories or equivalent slices and
MUST support incremental delivery instead of a single big-bang build.

Rationale: The project is time-boxed and multi-role; independent slices reduce
delivery risk and support review after every iteration.

### Operational Realism Over Demo Fiction

Feature design MUST favor realistic transport operations over overly simplified
demo assumptions. If a real-world workflow exists, such as driver cash handover
or route-stop validation, the documentation MUST either model it explicitly or
state why it is out of scope. AI-assisted features MUST remain explainable and
bounded.

Rationale: The system is evaluated on practical usefulness, not just UI breadth.

## Project Constraints

- The primary product is a responsive web system for a single shuttle operator.
- MVP scope excludes online gateway payment, automated refunds, and live GPS.
- Route optimization MUST use explainable heuristics or deterministic graph
  logic, not opaque ML requirements.
- Every feature spec MUST identify actors, assumptions, edge cases, and testable
  acceptance scenarios.
- Financial workflows MUST distinguish expected amount, actual amount, and
  discrepancy status.

## Delivery Workflow

- `PRODUCT_SPEC.md` serves as the broad product document.
- Spec-kit feature artifacts under `specs/` serve as implementation-facing,
  iteration-ready documents.
- Every new major scope area SHOULD include:
  - specification
  - use-case catalog
  - data model / ERD
  - quickstart or end-to-end validation guide
  - task breakdown
- Planning MUST not proceed with unresolved critical ambiguity about actors,
  financial ownership, or core data entities.

## Governance

This constitution governs product and design artifacts in this repository.
Amendments require a documented reason, semantic version update, and a review of
affected templates and downstream artifacts. Compliance review MUST happen
whenever a new feature spec, implementation plan, or major scope revision is
created. Minor wording fixes increment PATCH, materially expanded guidance
increments MINOR, and principle redefinition or removal increments MAJOR.

**Version**: 1.0.0 | **Ratified**: 2026-04-15 | **Last Amended**: 2026-04-15
