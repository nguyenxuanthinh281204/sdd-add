# Research Notes: Shuttle Operations Platform

## Decision 1: Use a single-operator domain model

- **Decision**: Model one transport company only for MVP.
- **Rationale**: Keeps roles, finance, route ownership, and reporting consistent.
- **Alternatives considered**: Multi-operator marketplace was rejected because it
  multiplies permissions, tenancy, and payout complexity.

## Decision 2: Use approved stops instead of arbitrary addresses

- **Decision**: Pickup and dropoff are limited to approved route stops.
- **Rationale**: This fits realistic shuttle operations and keeps optimization
  tractable.
- **Alternatives considered**: Free-form GPS addresses were rejected due to
  routing and support complexity.

## Decision 3: Model finance explicitly

- **Decision**: Introduce dedicated settlement and transfer verification records.
- **Rationale**: Real-world cash handover must be auditable and reviewable.
- **Alternatives considered**: Storing only a booking payment flag was rejected
  because it cannot represent shift-level discrepancy control.

## Decision 4: Keep optimization explainable

- **Decision**: Use deterministic route graph and heuristic stop ordering.
- **Rationale**: Explainable AI is easier to defend academically and operationally.
- **Alternatives considered**: Deep learning was rejected due to lack of data and
  explainability.

## Decision 5: Use seat-level movement data

- **Decision**: Track pickup and dropoff at booked-seat or passenger level.
- **Rationale**: Required for manifest accuracy, boarding control, and optimization.
- **Alternatives considered**: Booking-level pickup/dropoff only was rejected
  because group passengers may have different stop pairs.

## Decision 6: Separate operational status from financial status

- **Decision**: Trips, bookings, seats, and payments each have their own status set.
- **Rationale**: Boarding, cancellation, cash paid, and reconciliation are not
  the same lifecycle.
- **Alternatives considered**: A single generic status flag was rejected because
  it causes ambiguous transitions.

## Decision 7: Favor responsive web over native apps

- **Decision**: Deliver passenger and operations UI as responsive web interfaces.
- **Rationale**: Faster delivery and easier demo deployment.
- **Alternatives considered**: Dedicated mobile apps were rejected for MVP.

## Decision 8: Require audit records for sensitive actions

- **Decision**: Add an audit log for role changes, finance confirmation, and key
  operational edits.
- **Rationale**: Governance and investigation needs justify explicit traceability.
- **Alternatives considered**: Relying on generic server logs was rejected as
  too weak for domain review.
