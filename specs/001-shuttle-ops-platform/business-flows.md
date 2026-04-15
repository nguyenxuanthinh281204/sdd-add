# Business Flows: Shuttle Operations Platform

## Flow 1: Passenger Registration and Login

1. Passenger opens registration page.
2. Passenger enters full name, phone, email, and password.
3. System validates uniqueness and format.
4. System creates account with role `PASSENGER`.
5. Passenger logs in and receives role-based access.

## Flow 2: Trip Publication

1. Admin creates or selects approved stops and route.
2. Admin assigns vehicle, driver, departure time, and price.
3. System validates overlap conflicts and capacity rules.
4. Trip is saved as `DRAFT` then opened for booking.

## Flow 3: Passenger Search and Booking

1. Passenger searches by origin, destination, date, and seats.
2. System returns eligible trips and remaining seats.
3. Passenger chooses a trip and reviews seat map.
4. Passenger selects seats, pickup stop, and dropoff stop.
5. System validates cutoff, seat availability, and route order.
6. Booking is confirmed and notification is created.

## Flow 4: Booking Amendment and Cancellation

1. Passenger or staff opens an existing booking.
2. System checks status, cutoff, and amendment permissions.
3. Seat or passenger detail changes are applied if still valid.
4. If canceled, released seats return to availability and records remain auditable.

## Flow 5: Driver Trip Execution

1. Driver logs in and views today's assigned trips.
2. Driver opens trip manifest and stop sequence.
3. Driver marks boarded, no-show, or on-board passengers.
4. Trip progresses through planned stops.
5. Trip is closed when operational completion criteria are met.

## Flow 6: Dispatch and Exception Handling

1. Dispatcher monitors trip status and occupancy.
2. Delay, cancellation, or reassignment event occurs.
3. Dispatcher updates trip event and writes an exception reason.
4. System notifies impacted passengers and operations roles.

## Flow 7: Driver Cash Collection

1. Driver sees which bookings are cash payable.
2. Driver collects money during service according to company policy.
3. Driver marks paid or unpaid state per booking or passenger.
4. System calculates expected cash total for settlement.

## Flow 8: Cashier Settlement

1. Completed trip appears in cashier settlement queue.
2. Driver submits actual cash handed over.
3. Cashier counts received money and confirms accepted amount.
4. System marks settlement as `MATCHED`, `SHORT`, or `EXCESS`.

## Flow 9: Accountant Reconciliation

1. Accountant opens daily reconciliation by date or shift.
2. System loads bookings, payments, settlements, and transfer verifications.
3. Accountant reviews unresolved items and verifies manual transfers.
4. Reconciliation report is marked reviewed with notes.

## Flow 10: Route Optimization

1. Admin opens a future trip with active bookings.
2. System gathers route graph, booked pickup/dropoff stops, and constraints.
3. Admin runs optimization.
4. System returns suggested stop sequence and improvement metrics.
5. Admin approves or rejects the optimization result.

## Flow 11: KPI and Governance Review

1. Manager opens dashboard and selects filters.
2. System aggregates occupancy, revenue, cancellation, delay, and discrepancy metrics.
3. Manager drills into route-level or trip-level exceptions.
4. Governance reports remain read-only for manager role.

## Flow 12: Audit and Compliance Traceability

1. Sensitive action occurs, such as role change or settlement confirmation.
2. System records actor, action, target, timestamp, and summary payload.
3. Authorized staff review audit logs for investigation or defense.
