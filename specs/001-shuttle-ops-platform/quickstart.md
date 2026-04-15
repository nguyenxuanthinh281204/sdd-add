# Quickstart Validation: Shuttle Operations Platform

## Goal

Validate the four iterations in business order using seeded demo data and the
contracts/data model in this feature directory.

## Prerequisites

- Seed users for admin, driver, cashier, accountant, manager, and passenger
- Seed routes, stops, vehicles, and at least 3 trips
- API contract available from `contracts/openapi.yaml`
- Database created from `database-schema.sql`

## Iteration 1 Validation

1. Log in as admin and create route, stops, vehicle, and one open trip.
2. Log in as passenger and search by route/date.
3. Book two seats with pickup/dropoff selection.
4. Verify booking code, seat lock, and notification record.
5. Attempt a conflicting seat booking and confirm rejection.

## Iteration 2 Validation

1. Assign driver to an open trip.
2. Log in as driver and open today's trip manifest.
3. Mark one passenger boarded and one passenger no-show.
4. Update trip status from `OPEN` to `IN_PROGRESS` to `COMPLETED`.
5. Verify dispatch dashboard and exception log updates.

## Iteration 3 Validation

1. Use a cash booking and a bank transfer booking on the same completed trip.
2. Submit driver settlement for expected and actual cash.
3. Confirm settlement as cashier with matched or short result.
4. Verify one bank transfer as accountant.
5. Open daily reconciliation and confirm discrepancy highlighting.

## Iteration 4 Validation

1. Choose a future trip with active bookings at multiple intermediate stops.
2. Run route optimization and compare before/after metrics.
3. Accept the optimized sequence.
4. Open manager dashboard and filter by route/date.
5. Verify KPI, discrepancy, and exception views.
