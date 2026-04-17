# Product Specification

## AI-powered Interprovincial Shuttle Booking and Route Optimization System

## 1. Project Overview

### 1.1 Product Overview

The AI-powered Interprovincial Shuttle Booking and Route Optimization System is
a role-based web platform for a single shuttle operator to manage the full
journey from trip publication to post-trip reconciliation. It replaces
fragmented tools such as phone calls, chat messages, spreadsheets, and paper
manifests with one centralized operational system.

The product connects four business capabilities in a single workflow:

- Commerce: passengers search trips, choose seats, create bookings, and receive
  confirmations.
- Operations: admins publish trips, assign vehicles and drivers, manage seat
  inventory, and monitor day-to-day execution.
- Finance control: drivers submit collected cash, cashiers confirm handover,
  and accountants reconcile booking revenue and transfer records.
- Optimization and reporting: the system suggests improved stop sequences for
  future trips and exposes dashboards for occupancy, revenue, and exceptions.

For the MVP, the product is intentionally scoped around predefined routes,
approved stops, and explainable optimization instead of complex marketplace
behavior, live GPS telematics, or automated payment gateways. This keeps the
solution realistic for Vietnamese interprovincial shuttle operations while
still delivering clear business value: fewer booking errors, faster trip setup,
better seat utilization, stronger financial traceability, and a more
consistent passenger experience.

### 1.2 Problem Statement

Interprovincial shuttle and limousine transport in Vietnam is still often managed through phone calls, Facebook pages, Zalo messages, spreadsheets, and manual coordination. This creates common problems:

- Passengers cannot reliably see real-time seat availability.
- Operators manually manage bookings, which increases the risk of double-booked seats and missed reservations.
- Drivers and admins do not have a single source of truth for trip schedules and passenger lists.
- Trips are created based on experience rather than booking demand, causing empty seats, inefficient stop sequences, and avoidable delays.
- Passengers receive inconsistent confirmation and trip updates.

This project solves these issues by building a working shuttle booking platform with a practical route optimization module that helps operators plan trips more efficiently.

### 1.3 Target Users and System Actors

| User Type | Needs |
| --- | --- |
| Passenger | Search trips, choose seats, book tickets, receive confirmation, review bookings |
| Driver | View assigned trip information and passenger manifest, know pickup/dropoff sequence, record collected cash if required |
| Admin/Operator | Create routes and trips, assign vehicles and drivers, monitor bookings, run route optimization, manage operations |
| Cashier | Receive end-of-shift cash from drivers, verify ticket totals, record settlement differences |
| Accountant | Review daily revenue, reconcile cash/bank transfer records, export finance reports |
| Manager | View business KPIs, approve operational rules, monitor route performance and exceptions |

### 1.3.1 Actor Responsibilities

| Actor | Primary Responsibilities | Key Screens/Modules |
| --- | --- | --- |
| Passenger | Search, book, cancel within policy, review notifications and booking history | Search, trip detail, checkout, my bookings |
| Driver | View assigned trip, passenger manifest, trip stops, confirm boarding, submit collected cash summary | Driver trip view, manifest, settlement summary |
| Cashier | Receive cash from drivers, verify sold seats versus collected amount, record handover result | Cash shift, settlement, discrepancy log |
| Accountant | Verify payment records, monitor cash and transfer totals, close daily report | Finance dashboard, reconciliation report |
| Admin/Operator | Maintain routes, trips, vehicles, seat maps, users, notifications, route optimization | Admin dashboard, CRUD modules |
| Manager | Read-only overview of KPIs, occupancy, revenue, route utilization, exception logs | Dashboard, reports |

### 1.3.2 Role Design for MVP

- `PASSENGER`: self-service booking user.
- `DRIVER`: operational user assigned to trips.
- `CASHIER`: operational finance user handling end-of-shift cash settlement.
- `ACCOUNTANT`: finance control user reviewing reconciliation and revenue.
- `ADMIN`: full configuration and operational management user.
- `MANAGER`: read-only reporting role. This role may be merged with `ADMIN` if the team needs to reduce scope, but the responsibilities should still be documented.

### 1.4 Project Goals

- Build a working end-to-end system for booking interprovincial shuttle trips.
- Prevent double-booked seats through centralized seat management.
- Help admins create and manage trips quickly.
- Provide a simple AI-assisted route optimization feature that improves stop ordering and trip efficiency.
- Deliver a deployable student project within 14 weeks.

### 1.5 Success Criteria

- Passenger can complete search to booking confirmation in under 3 minutes.
- Admin can create a trip in under 3 minutes.
- System prevents duplicate seat booking on the same trip.
- Route optimization produces a suggested stop sequence in under 10 seconds for normal demo data.
- Dashboard shows useful operational metrics such as trips, occupancy, and bookings.

### 1.6 Project Assumptions

- The MVP is built for one shuttle operator/company, not a multi-company marketplace.
- Trips mainly follow predefined interprovincial corridors, for example Ho Chi Minh City to Da Lat or Hanoi to Hai Phong.
- Pickup and dropoff happen at approved stops, not arbitrary GPS addresses.
- Online payment is not required for MVP; booking can be confirmed as cash or bank transfer later.
- Drivers may collect cash directly from passengers during boarding or dropoff, depending on company policy.
- Cash collected by drivers is reconciled internally with a cashier at the end of the shift; the system records the settlement result but does not automate physical cash verification.
- Refunds, partial refunds, and automated compensation workflows are out of scope for MVP.
- The system stores planned stop and travel-time data; it does not calculate real-time geospatial distance from live GPS streams.

## 2. System Scope

### 2.1 Included in MVP

| Area | Included Scope |
| --- | --- |
| User accounts | Passenger self-registration, login, role-based access, admin-created driver accounts |
| Search and booking | Search trips by origin, destination, date, seats; select seat; create booking |
| Seat management | Visual seat availability, seat assignment, seat blocking by admin |
| Trip management | Admin creates trips, assigns route, vehicle, driver, sets price and status |
| Route setup | Admin manages routes, stops, and route stop order |
| AI optimization | Suggest optimized stop sequence for a trip based on bookings and predefined stop graph |
| Notifications | Booking confirmation and trip status updates through in-app notification and email |
| Dashboard | Admin overview for bookings, trips, occupancy, and route performance |
| Driver support | Minimal driver view or printable manifest for assigned trips |
| Cash handling | Record driver-collected cash totals, cashier settlement, discrepancy notes, and daily close summary |
| Finance reconciliation | Accountant review of cash versus booking totals and bank transfer totals |

### 2.2 Excluded from MVP

| Excluded Item | Reason |
| --- | --- |
| Real-time GPS tracking | Too large for 14 weeks; hardware and map complexity |
| Dynamic pricing | Adds pricing complexity without core value for MVP |
| Marketplace for multiple bus companies | Expands data model, roles, and operations too much |
| Full mobile app for both passenger and admin | Responsive web is faster and more realistic |
| Automated payment gateway integration | High integration risk; not required to validate core flows |
| Automated refund processing | Requires payment integration and exception workflows not needed for MVP |
| Live traffic API rerouting | Requires external APIs and advanced dispatching logic |
| Arbitrary home pickup optimization | Harder routing problem; approved stops only is more realistic |
| Real-time stop distance measurement from GPS | Requires telematics hardware and continuous location ingestion |
| Advanced forecasting with machine learning | Requires historical data and more tuning than student scope allows |

## 3. Core Features

### 3.1 Feature: User Authentication

**Description**

Allows passengers to register and log in, and supports role-based access for passengers, drivers, and admins.

**User Story**

- As a passenger, I want to register and log in so I can book trips and view my bookings.
- As an admin, I want secure access to operational screens.
- As a driver, I want to log in and see my assigned trips.

**Detailed Flow**

1. Passenger opens registration page.
2. Passenger enters full name, phone, email, and password.
3. System validates uniqueness of phone/email and password rules.
4. System creates account with role `PASSENGER`.
5. User logs in with phone/email and password.
6. System verifies credentials and issues JWT token.
7. Frontend redirects user based on role.
8. Admin can create driver accounts from admin panel.

**Business Logic**

- Passengers can self-register.
- Driver and admin accounts are created by admin or seeded by the system.
- Passwords are hashed before storage.
- JWT token contains user id and role.
- Protected endpoints are restricted by role.

**Edge Cases**

- Duplicate email or phone.
- Invalid password length or format.
- Wrong credentials.
- Inactive account tries to log in.

**Acceptance Criteria**

- Passenger can register with valid information.
- User can log in and receive a valid token.
- Passenger cannot access admin endpoints.
- Driver can access only driver-related pages.

### 3.2 Feature: Booking System

**Description**

Enables passengers to search available trips, select seats, and create a booking.

**User Story**

As a passenger, I want to search for a trip between two provinces, pick my preferred seat, and reserve it quickly.

**Detailed Flow**

1. Passenger enters origin, destination, date, and number of seats.
2. System returns matching trips with price, departure time, remaining seats, and vehicle type.
3. Passenger opens trip details.
4. System displays seat map and stop list.
5. Passenger selects one or more available seats.
6. Passenger enters contact information and passenger names.
7. System re-validates seat availability in a transaction.
8. Booking is created with status `CONFIRMED` if no payment step is required.
9. System sends confirmation notification and shows booking code.

**Business Logic**

- Only trips with status `OPEN` and future departure time can be booked.
- Seat assignment is unique per trip.
- Maximum seats per booking should be limited, for example 5 seats, to simplify operations.
- Fare can be route-based or trip-based fixed price in MVP.
- Booking cutoff should be set, for example 30 minutes before departure.

**Edge Cases**

- Passenger selects a seat that was booked by another user seconds earlier.
- Trip becomes full during booking.
- Passenger books a trip in the past.
- Origin and destination are the same.

**Acceptance Criteria**

- Search returns only valid trips for the selected date and route.
- System rejects duplicate seat assignments.
- Booking generates a unique booking code.
- Passenger can view booking details after successful booking.

### 3.3 Feature: Trip Management

**Description**

Allows admins to create and manage trips for predefined routes.

**User Story**

As an admin, I want to create trips, assign vehicles and drivers, and open them for booking.

**Detailed Flow**

1. Admin chooses an existing route.
2. Admin selects departure date/time, vehicle, driver, and price.
3. System validates driver and vehicle availability.
4. System creates trip and generates initial seat availability from vehicle layout.
5. Admin changes trip status to `OPEN`.
6. Admin can update trip details or cancel trip before departure.
7. If trip is canceled, system notifies affected passengers.

**Business Logic**

- A trip belongs to one route and one vehicle.
- A driver or vehicle cannot be assigned to overlapping trips.
- Trip capacity comes from vehicle seat capacity.
- A trip may start as `DRAFT`, then become `OPEN`, `FULL`, `CLOSED`, `IN_PROGRESS`, `COMPLETED`, or `CANCELED`.

**Edge Cases**

- Admin assigns a driver already assigned to another trip at the same time.
- Admin reduces capacity below the number of sold seats.
- Trip is canceled after passengers already booked.

**Acceptance Criteria**

- Admin can create, edit, open, close, and cancel trips.
- System prevents overlapping driver or vehicle assignments.
- Trip status updates are reflected in search results.

### 3.4 Feature: Seat Management

**Description**

Handles seat layout generation, seat status tracking, and admin seat controls.

**User Story**

As a passenger, I want to see which seats are available before I book. As an admin, I want to block unusable seats if needed.

**Detailed Flow**

1. Admin defines seat layout in vehicle record, for example 16 seats.
2. When a trip is created, the system derives the seat map from the vehicle layout.
3. Passenger opens seat selection screen.
4. System marks seats as available, occupied, or blocked.
5. Passenger selects seats and submits booking.
6. System stores selected seat numbers under booking seats.
7. Admin may block or unblock seats before trip departure.

**Business Logic**

- Each seat number is unique within a vehicle layout.
- A blocked seat cannot be booked.
- Occupied seats come from active booking records.
- If a booking is canceled, its seats return to available status.

**Edge Cases**

- A seat is blocked after a passenger starts seat selection.
- Seat layout changes after trips already exist.
- Partial seat cancellation is requested.

**Acceptance Criteria**

- Seat map is visible on trip details page.
- Occupied and blocked seats cannot be selected.
- Canceling a booking releases seats correctly.

### 3.5 Feature: Route Optimization

**Description**

Provides an AI-assisted suggestion for the best stop sequence for a trip using practical optimization algorithms.

**User Story**

As an admin, I want the system to suggest a more efficient stop sequence based on actual bookings so the trip can reduce unnecessary detours and improve occupancy planning.

**Detailed Flow**

1. Admin opens a trip that has bookings.
2. System gathers trip route, booked pickup/dropoff stops, vehicle capacity, and stop-to-stop travel times.
3. Admin clicks `Optimize Route`.
4. Optimization engine calculates a suggested stop sequence and estimated travel time.
5. System shows current route versus suggested route.
6. Admin reviews estimated distance/time improvement.
7. Admin accepts suggestion to update trip stops, or rejects it.

**Business Logic**

- Start and end terminals are fixed.
- Intermediate stops come only from approved stops on the route.
- Only stops with active passenger demand are included in optimization.
- Suggested sequence must keep pickup before the same passenger's dropoff.
- Optimization is allowed only before trip status becomes `IN_PROGRESS`.

**Edge Cases**

- Trip has no bookings.
- Only one intermediate stop exists, so optimization adds no value.
- Missing travel-time data between two stops.
- Suggested route is longer than the original route due to constraints.

**Acceptance Criteria**

- Admin can run optimization for an eligible trip.
- System returns a stop sequence and estimated total travel time.
- Admin can apply the suggestion and update trip stop order.
- Optimization completes within 10 seconds for typical demo data.

### 3.6 Feature: Basic Notification

**Description**

Sends booking confirmations and trip status updates to passengers.

**User Story**

As a passenger, I want a confirmation message after booking so I know my reservation was recorded.

**Detailed Flow**

1. Booking is created successfully.
2. System creates a notification record.
3. System sends in-app notification and email confirmation.
4. Passenger can view booking code and trip details from the booking success page.
5. If trip status changes, affected passengers receive a new notification.

**Business Logic**

- Notifications are triggered for booking confirmation, booking cancellation, trip cancellation, and major trip update.
- Email sending failure should not roll back the booking.
- Notification records should store status such as `PENDING`, `SENT`, or `FAILED`.

**Edge Cases**

- Invalid or missing email address.
- Mail server temporarily fails.
- Same event is triggered twice.

**Acceptance Criteria**

- Passenger receives confirmation in the system immediately after booking.
- Email status is stored even if sending fails.
- Admin can see whether booking confirmation was attempted.

### 3.7 Feature: Admin Dashboard

**Description**

Provides a simple operational overview for admins.

**User Story**

As an admin, I want to see bookings, occupancy, and trip status at a glance so I can manage daily operations.

**Detailed Flow**

1. Admin logs in and opens dashboard.
2. System loads metrics for selected date range.
3. Dashboard displays cards, charts, and tables.
4. Admin filters by route or date.
5. Admin drills down into trips with low occupancy or high booking volume.

**Business Logic**

- Metrics are computed from active trips and confirmed bookings.
- Occupancy rate equals booked seats divided by total seats.
- Revenue estimate uses confirmed bookings only.
- Dashboard is read-oriented; detailed edits happen in management screens.

**Edge Cases**

- No data exists for the selected date range.
- Canceled bookings distort metrics if not filtered correctly.

**Acceptance Criteria**

- Dashboard shows total trips, confirmed bookings, occupancy rate, and estimated revenue.
- Filters by date range and route work correctly.
- Metrics refresh after new bookings or trip updates.

### 3.8 Feature: Cash Collection and Driver Settlement

**Description**

Supports the common real-world process where drivers collect cash directly from passengers, then hand over the collected amount to a cashier at the end of the trip or shift.

**User Story**

- As a driver, I want to see which bookings are cash-based so I can collect the correct amount.
- As a cashier, I want to record the amount handed over by the driver so the company can track revenue and discrepancies.
- As an accountant, I want a traceable settlement record so I can reconcile bookings against collected cash.

**Detailed Flow**

1. Passenger booking is created with payment method `CASH` or `BANK_TRANSFER_PENDING`.
2. Driver opens assigned trip and sees booking list with expected payable amount.
3. During boarding or service, driver marks whether each passenger has paid.
4. After trip completion, system calculates expected cash total for all paid cash bookings.
5. Driver submits a settlement summary with actual handed-over amount and optional note.
6. Cashier reviews the trip summary, counts received cash, and records accepted amount.
7. System stores discrepancy amount if the expected amount and received amount differ.
8. Accountant reviews settlement records in daily reconciliation.

**Business Logic**

- Cash settlement is allowed only for trips in `COMPLETED` or `CLOSED` state.
- A booking paid by bank transfer must not be counted again as collected cash.
- One trip may have one final settlement record for MVP.
- Any discrepancy requires a note and must remain visible in reports.

**Edge Cases**

- Driver submits settlement before trip completion.
- Some passengers are marked unpaid even though the booking exists.
- Cashier receives less money than expected.
- Settlement record needs correction after initial save.

**Acceptance Criteria**

- Driver can view expected cash amount per trip.
- Cashier can record received amount and discrepancy note.
- System produces a settlement status such as `MATCHED`, `SHORT`, or `EXCESS`.
- Accountant can filter trips with discrepancies.

### 3.9 Feature: Finance Reconciliation and Reporting

**Description**

Provides simple finance control for daily booking revenue by payment method and settlement result.

**User Story**

- As an accountant, I want to reconcile booking totals against cash settlement and transfer records so that finance data is trustworthy.
- As a manager, I want a daily revenue summary by route and payment method.

**Detailed Flow**

1. Accountant selects a date or shift.
2. System loads completed trips, confirmed bookings, payment methods, and settlement records.
3. System groups revenue into cash, bank transfer, and unpaid amounts.
4. System highlights trips with missing settlement or discrepancy.
5. Accountant adds reconciliation note and marks the report as reviewed.

**Business Logic**

- Revenue report uses confirmed bookings and excludes canceled seats.
- Cash revenue is considered fully reconciled only after cashier confirmation.
- Bank transfer revenue for MVP may be marked manually as verified or unverified.
- The reconciliation screen is read-mostly; it does not edit booking seat assignments.

**Edge Cases**

- Completed trip has no settlement record.
- Bank transfer was promised but never verified.
- Booking was canceled after an initial payment mark.

**Acceptance Criteria**

- Accountant can view totals by payment method.
- System flags unreconciled trips.
- Daily report can be exported or printed for demo purposes.

## 4. AI Component

### 4.1 AI Approach

The AI component should be framed as a practical optimization engine, not deep learning. Recommended approach:

- Shortest path calculation using Dijkstra on a route stop graph
- Greedy stop-sequence optimization using nearest-neighbor or insertion heuristic
- Optional demand grouping by time window to highlight underbooked trips

This is realistic, explainable, and implementable by final-year students.

### 4.2 Input Data

| Input | Description |
| --- | --- |
| Route stops | Approved stops for each route |
| Distance/time matrix | Estimated travel time or distance between stops |
| Trip data | Departure time, assigned vehicle, capacity |
| Booking data | Pickup stop, dropoff stop, passenger count, booking status |
| Constraints | Fixed start/end terminals, max seats, pickup before dropoff |

### 4.3 Output

| Output | Description |
| --- | --- |
| Suggested stop sequence | Ordered list of pickup/dropoff stops for the trip |
| Estimated duration | Total estimated trip time after optimization |
| Improvement metrics | Distance/time before versus after optimization |
| Applied route plan | Updated trip stop list if admin accepts suggestion |

### 4.4 How It Improves Efficiency

- Removes unnecessary intermediate stops with no passengers.
- Reorders valid stops to reduce detours.
- Helps admins see whether the current plan is inefficient.
- Improves operator decision-making without requiring large training data.

### 4.5 Practical Algorithm Design

1. Start with the route's fixed origin and destination.
2. Collect all active pickup and dropoff stops for a selected trip.
3. Remove duplicate stops and stops with no active bookings.
4. Use shortest-path data or predefined travel-time matrix between stops.
5. Build a feasible stop order using a greedy heuristic.
6. Validate that every passenger's pickup occurs before dropoff.
7. Estimate total duration and compare with the route's default plan.
8. Return suggestion to admin for manual approval.

### 4.6 Why This Is Better Than Deep Learning for This Project

- No large historical dataset is required.
- The result is easier to explain in a viva/demo.
- The algorithm can be completed and tested within 14 weeks.
- It directly supports the business problem of route efficiency.

## 5. Data Model

### 5.1 Main Entities

| Entity | Key Fields |
| --- | --- |
| User | `id`, `full_name`, `phone`, `email`, `password_hash`, `role`, `status`, `created_at` |
| Vehicle | `id`, `plate_number`, `model_name`, `seat_capacity`, `seat_layout_json`, `status` |
| Stop | `id`, `name`, `province`, `district`, `address`, `latitude`, `longitude`, `is_active` |
| Route | `id`, `code`, `name`, `origin_stop_id`, `destination_stop_id`, `base_price`, `estimated_duration_min`, `status` |
| RouteStop | `id`, `route_id`, `stop_id`, `stop_order`, `standard_offset_min`, `pickup_allowed`, `dropoff_allowed` |
| Trip | `id`, `route_id`, `vehicle_id`, `driver_id`, `departure_time`, `estimated_arrival_time`, `price`, `status`, `created_by` |
| TripStop | `id`, `trip_id`, `stop_id`, `sequence_no`, `planned_arrival_time`, `optimized_by_ai` |
| Booking | `id`, `booking_code`, `user_id`, `trip_id`, `contact_name`, `contact_phone`, `total_seats`, `total_price`, `payment_method`, `payment_status`, `status`, `created_at` |
| BookingSeat | `id`, `booking_id`, `seat_number`, `passenger_name`, `pickup_stop_id`, `dropoff_stop_id`, `fare_amount`, `status` |
| CashSettlement | `id`, `trip_id`, `driver_id`, `cashier_id`, `expected_cash_amount`, `actual_cash_amount`, `discrepancy_amount`, `status`, `driver_submitted_at`, `cashier_confirmed_at`, `note` |
| BankTransferVerification | `id`, `booking_id`, `verified_by`, `verified_at`, `reference_code`, `status`, `note` |
| Notification | `id`, `user_id`, `booking_id`, `trip_id`, `type`, `channel`, `title`, `message`, `status`, `sent_at` |
| OptimizationRun | `id`, `trip_id`, `algorithm_name`, `input_summary_json`, `output_summary_json`, `distance_before_km`, `distance_after_km`, `time_before_min`, `time_after_min`, `created_at`, `accepted_by` |

### 5.2 Relationships

- One `Route` has many `RouteStop` and many `Trip`.
- One `Trip` belongs to one `Route`, one `Vehicle`, and one `Driver`.
- One `Trip` has many `TripStop` and many `Booking`.
- One `Booking` belongs to one passenger `User` and one `Trip`.
- One `Booking` has many `BookingSeat`.
- `BookingSeat` references pickup and dropoff `Stop`.
- One `Trip` may have one `CashSettlement` record in MVP.
- One `Booking` may have zero or one `BankTransferVerification`.
- One `User` can receive many `Notification`.

### 5.3 Suggested SQL Constraints

- Unique: `users.phone`, `users.email`, `vehicles.plate_number`, `bookings.booking_code`
- Unique active seat booking: `(trip_id, seat_number)` via `BookingSeat` joined to active booking status
- Check: `origin_stop_id != destination_stop_id`
- Check: `total_seats > 0`
- Check: `expected_cash_amount >= 0`
- Check: `actual_cash_amount >= 0`
- Foreign keys on all entity references

### 5.4 Logical Database Schema Notes

The database should be designed before implementation in order to prevent feature gaps and AI-generated inconsistencies. At minimum, the team should prepare an ERD that covers:

- Identity domain: `users`, role/status enums, audit metadata.
- Transport domain: `vehicles`, `routes`, `stops`, `route_stops`, `trips`, `trip_stops`.
- Sales domain: `bookings`, `booking_seats`, booking status transitions, seat constraints.
- Finance domain: `cash_settlements`, `bank_transfer_verifications`, payment status, discrepancy tracking.
- Support domain: `notifications`, `optimization_runs`, optional `audit_logs`.

### 5.5 Minimum Table-Level Design Guidance

| Table | Important Design Notes |
| --- | --- |
| `users` | Support roles `PASSENGER`, `DRIVER`, `CASHIER`, `ACCOUNTANT`, `ADMIN`, `MANAGER`; store `status`, `created_at`, `updated_at` |
| `trips` | Include route, vehicle, driver, departure, ETA, price, status, and operational note |
| `bookings` | Store booking-level contact and payment summary; do not duplicate seat-level stop details here beyond summary fields |
| `booking_seats` | Store per-passenger seat number and pickup/dropoff stop to support route optimization and manifest generation |
| `cash_settlements` | Store expected amount, actual amount, discrepancy, participants, timestamps, and reason note |
| `notifications` | Store event type, delivery channel, send status, retry count if implemented |
| `optimization_runs` | Keep serialized input/output snapshots to explain AI decisions during demo or review |

## 6. API Design

### 6.1 Core Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Register passenger |
| POST | `/api/v1/auth/login` | Login and get token |
| GET | `/api/v1/me` | Get current user profile |
| GET | `/api/v1/stops` | List active stops |
| GET | `/api/v1/trips/search` | Search available trips |
| GET | `/api/v1/trips/{tripId}` | View trip details and seat map |
| POST | `/api/v1/bookings` | Create booking |
| GET | `/api/v1/bookings/me` | List current passenger bookings |
| GET | `/api/v1/bookings/{id}` | View booking details |
| PATCH | `/api/v1/bookings/{id}/cancel` | Cancel booking |
| GET | `/api/v1/notifications/me` | List user notifications |
| GET | `/api/v1/driver/trips/today` | Driver assigned trips |
| POST | `/api/v1/driver/trips/{id}/settlements` | Driver submits collected cash summary |
| GET | `/api/v1/admin/dashboard` | Dashboard metrics |
| POST | `/api/v1/admin/routes` | Create route |
| GET | `/api/v1/admin/routes` | List routes |
| POST | `/api/v1/admin/trips` | Create trip |
| PATCH | `/api/v1/admin/trips/{id}` | Update trip |
| PATCH | `/api/v1/admin/trips/{id}/status` | Update trip status |
| POST | `/api/v1/admin/vehicles` | Create vehicle |
| POST | `/api/v1/admin/trips/{id}/optimize-route` | Run optimization |
| POST | `/api/v1/admin/trips/{id}/apply-optimization` | Save suggested stop order |
| POST | `/api/v1/cashier/settlements/{id}/confirm` | Cashier confirms received cash |
| GET | `/api/v1/accountant/reconciliation/daily` | Daily finance reconciliation report |
| PATCH | `/api/v1/accountant/bank-transfers/{id}/verify` | Mark bank transfer as verified |

### 6.2 Example: Register

**Request**

```http
POST /api/v1/auth/register
Content-Type: application/json
```

```json
{
  "fullName": "Nguyen Van A",
  "phone": "0912345678",
  "email": "vana@example.com",
  "password": "Pass@1234"
}
```

**Response**

```json
{
  "message": "Registration successful",
  "user": {
    "id": 12,
    "fullName": "Nguyen Van A",
    "role": "PASSENGER"
  }
}
```

### 6.3 Example: Search Trips

**Request**

```http
GET /api/v1/trips/search?originStopId=1&destinationStopId=5&date=2026-05-20&seats=2
```

**Response**

```json
{
  "items": [
    {
      "tripId": 101,
      "routeName": "Ho Chi Minh City - Da Lat",
      "departureTime": "2026-05-20T07:00:00+07:00",
      "estimatedArrivalTime": "2026-05-20T13:30:00+07:00",
      "price": 280000,
      "availableSeats": 6,
      "vehicleType": "16-seat limousine"
    }
  ]
}
```

### 6.4 Example: Create Booking

**Request**

```http
POST /api/v1/bookings
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "tripId": 101,
  "contactName": "Nguyen Van A",
  "contactPhone": "0912345678",
  "paymentMethod": "CASH",
  "seats": [
    {
      "seatNumber": "A01",
      "passengerName": "Nguyen Van A",
      "pickupStopId": 1,
      "dropoffStopId": 5
    },
    {
      "seatNumber": "A02",
      "passengerName": "Tran Thi B",
      "pickupStopId": 1,
      "dropoffStopId": 5
    }
  ]
}
```

**Response**

```json
{
  "bookingId": 5501,
  "bookingCode": "BK-20260520-5501",
  "status": "CONFIRMED",
  "totalPrice": 560000
}
```

### 6.5 Example: Create Trip

**Request**

```http
POST /api/v1/admin/trips
Authorization: Bearer <admin-token>
Content-Type: application/json
```

```json
{
  "routeId": 3,
  "vehicleId": 2,
  "driverId": 8,
  "departureTime": "2026-05-20T07:00:00+07:00",
  "price": 280000
}
```

### 6.6 Example: Optimize Route

**Request**

```http
POST /api/v1/admin/trips/101/optimize-route
Authorization: Bearer <admin-token>
```

**Response**

```json
{
  "tripId": 101,
  "algorithm": "dijkstra_greedy_v1",
  "currentSequence": ["Ben Xe Mien Dong", "Bao Loc", "Da Lat Center"],
  "suggestedSequence": ["Ben Xe Mien Dong", "Bao Loc", "Da Lat Center"],
  "timeBeforeMin": 390,
  "timeAfterMin": 365,
  "distanceBeforeKm": 305,
  "distanceAfterKm": 292,
  "improvementPercent": 4.26
}
```

## 7. UI/UX Screens

| Screen | Users | Description |
| --- | --- | --- |
| Login | All | Phone/email and password login |
| Register | Passenger | Create passenger account |
| Passenger Home/Search | Passenger | Search form for origin, destination, date, seats |
| Search Results | Passenger | List of matching trips with price and availability |
| Trip Detail and Seat Selection | Passenger | Stop list, vehicle info, seat map, select seats |
| Booking Checkout | Passenger | Enter contact info and confirm booking |
| Booking Success | Passenger | Show booking code, trip details, confirmation status |
| My Bookings | Passenger | View current and past bookings |
| Notification Center | Passenger/Admin | In-app notifications |
| Admin Dashboard | Admin | KPI cards, occupancy chart, trip overview |
| Route Management | Admin | Create and edit routes and route stops |
| Trip Management | Admin | Create trips, assign vehicle/driver, update statuses |
| Vehicle Management | Admin | Manage vehicles and seat layouts |
| Driver Management | Admin | Create drivers and manage assignments |
| Optimization Screen | Admin | Run route optimization and compare current vs suggested stop order |
| Driver Trip View | Driver | View assigned trip details and passenger manifest |

### UI Principles

- Keep the UI simple and task-focused.
- Use responsive web layout so passengers can book from phone browser.
- Avoid complicated animations or multi-step forms unless they improve clarity.
- Prioritize visibility of seat availability, trip status, and booking code.

## 8. Validation Rules

### 8.1 Input Validation

| Field | Rule |
| --- | --- |
| Full name | Required, 2 to 100 characters |
| Phone | Required, Vietnamese phone format such as `0xxxxxxxxx` or `+84xxxxxxxxx` |
| Email | Optional or required by project choice, but must match standard email format |
| Password | Minimum 8 characters, at least one letter and one number |
| Departure time | Must be a future datetime when creating an open trip |
| Seats per booking | Minimum 1, maximum 5 |
| Price | Positive numeric value |
| Stop coordinates | Valid latitude and longitude range |

### 8.2 Business Constraints

| Rule | Description |
| --- | --- |
| Unique seat per trip | A seat cannot be sold twice on the same trip |
| Pickup before dropoff | Passenger dropoff stop must come after pickup stop on route order |
| No overlapping driver assignment | Driver cannot be on two active trips at overlapping times |
| No overlapping vehicle assignment | Vehicle cannot be on two active trips at overlapping times |
| Booking cutoff | No booking within 30 minutes before departure |
| Status transition rules | Trip cannot move from `COMPLETED` back to `OPEN` |
| Cancellation restriction | Booking cannot be canceled after trip starts |
| Route integrity | Origin and destination must be different stops |

### 8.3 End-to-End Test Scenarios

The project should focus on realistic test scenarios that cover complete business flows, not just many isolated test cases.

| Scenario ID | Scenario | Actors | Expected Result |
| --- | --- | --- | --- |
| TS-01 | Passenger registers, logs in, searches trip, books available seat | Passenger | Booking succeeds, seat becomes unavailable, notification created |
| TS-02 | Two passengers attempt to book the same seat concurrently | Passenger | Only one booking succeeds; the other gets seat conflict error |
| TS-03 | Admin creates trip with driver or vehicle already assigned at the same time | Admin | System rejects overlapping assignment |
| TS-04 | Admin runs optimization on a trip with bookings | Admin | Suggested stop sequence returned within performance threshold |
| TS-05 | Driver views manifest and submits collected cash after trip completion | Driver | Settlement summary saved with expected amount |
| TS-06 | Cashier confirms less cash than expected | Cashier | Discrepancy status recorded and visible in report |
| TS-07 | Accountant reviews daily reconciliation for mixed cash and transfer bookings | Accountant | Report totals match verified records and flag unresolved items |
| TS-08 | Passenger tries to book after cutoff time | Passenger | System rejects booking with clear validation message |
| TS-09 | Inactive account attempts login | Any authenticated role | Login is blocked |
| TS-10 | Trip is canceled after bookings exist | Admin, Passenger | Passengers receive cancellation notice and trip disappears from booking search |

## 9. Non-functional Requirements

| Category | Requirement |
| --- | --- |
| Performance | Search results should load in under 3 seconds for normal demo data |
| Performance | Booking transaction should complete in under 5 seconds |
| Performance | Route optimization should return in under 10 seconds for up to 20 active stops |
| Security | Passwords hashed with bcrypt or Argon2 |
| Security | JWT-based authentication with role-based authorization |
| Security | Server-side validation for all important actions |
| Reliability | Booking creation must use database transaction or equivalent atomic logic |
| Availability | Single demo deployment is acceptable; no multi-region requirement |
| Scalability | Design for one operator and several hundred bookings per day |
| Maintainability | Use layered architecture and API documentation |
| Logging | Record admin actions, booking creation, login attempts, optimization runs |
| Backup | Daily database export during testing/demo phase |

### 9.1 Security and Authentication Requirements

| Area | Requirement |
| --- | --- |
| Password policy | Minimum 8 characters; at least one letter and one number; hashing only on server side |
| Token policy | JWT must include expiration; refresh token is optional for MVP but session expiry behavior must be documented |
| Authorization | Every protected endpoint must enforce role and active account status from database, not only token claims |
| Sensitive data | Do not expose password hashes, internal notes, or cashier discrepancy notes to passengers |
| Transport security | Use HTTPS in deployed environments |
| Auditability | Log login attempts, role changes, trip status changes, settlement confirmations, and reconciliation actions |
| Input safety | Validate and sanitize all user input; reject malformed identifiers, seat numbers, and route references |
| Secret management | Environment variables must be used for JWT secret, database URL, SMTP credentials, and admin bootstrap credentials |

### 9.2 Operational Assumptions and Scope Limits

| Area | Assumption / Limit |
| --- | --- |
| Payment | No online payment gateway in MVP |
| Refund | No automated refund or chargeback workflow |
| GPS | No real-time tracking, no driver mobile GPS ingestion |
| Distance calculation | Uses predefined stop graph or distance/time matrix, not live map routing |
| Company model | Single operator only |
| Booking channel | Web-first system; manual bookings by staff may be added later but are not core MVP scope |

### 9.3 Reliability and Data Integrity Rules

- Seat booking must be atomic and protected against race conditions.
- Financial settlement data must be append-audit friendly; sensitive corrections should be traceable.
- Daily reporting totals must be reproducible from underlying booking and settlement records.
- Demo seed data should include enough bookings and routes to exercise dashboard and optimization flows.

## 10. Tech Stack Suggestion

### 10.1 Recommended Stack

| Layer | Recommendation | Why |
| --- | --- | --- |
| Frontend | React 19 + Vite 6 + TypeScript 5 + Tailwind CSS 4 | Fast to build, strong ecosystem, suitable for responsive web |
| Backend API | Node.js 22 LTS + NestJS 11 + TypeScript 5 | Strong structure for modular REST API and role-based backend |
| Database | PostgreSQL 16 | Strong relational support and constraints |
| ORM | Prisma 6 | Faster database development, migrations, and schema clarity |
| AI/Optimization | Python 3.12 + FastAPI or isolated Node module with graph algorithms | Practical for implementing Dijkstra and heuristics |
| Notification | Nodemailer with Mailtrap or SMTP sandbox | Simple for demo email confirmation |
| Deployment | Docker Compose v2 + Render/Railway/VPS | Easy demo deployment and team onboarding |

### 10.2 Recommended Delivery Choice

- Recommended MVP frontend: responsive web app
- Recommended AI choice: heuristic optimization, not machine learning
- Recommended payment choice: cash or manual bank transfer only
- Recommended container runtime for the team: Docker Engine 26.x with Docker Compose v2

### 10.3 Infrastructure and Environment Standard

| Area | Standard |
| --- | --- |
| Source control | GitHub repository with protected `main` branch |
| Branching | Feature branch workflow with pull request review |
| Local environment | `.env.example` must define all required variables |
| Containerization | All core services must run through `docker compose up` for consistent onboarding |
| Database migration | Prisma migrations or equivalent must be versioned in repository |
| Seed data | Include repeatable seed scripts for routes, stops, vehicles, users, and demo bookings |
| API docs | Swagger/OpenAPI or equivalent auto-generated API documentation |

### 10.4 CI/CD Requirement

| Stage | Requirement |
| --- | --- |
| CI trigger | Run on every pull request and push to `main` |
| CI checks | Install dependencies, lint, type-check, run unit/integration tests, build frontend and backend |
| Image build | Optional for MVP, but Docker build should be validated before deployment |
| CD target | One demo environment is enough |
| Suggested tooling | GitHub Actions is recommended; Jenkins is acceptable if the team already knows it |

### 10.5 If the Team Already Knows Other Stacks

- Spring Boot + React is also acceptable.
- ASP.NET Core + React is also acceptable.
- Flutter should only be chosen if the team is already comfortable with it and can still build an admin web panel.

## 11. Development Roadmap (14 Weeks)

| Weeks | Focus | Deliverables |
| --- | --- | --- |
| 1-2 | Planning and Design | Final scope, user stories, wireframes, ERD, API contract, seed routes/stops |
| 3-4 | Foundation | Project setup, authentication, database schema, role management |
| 5-6 | Core Booking | Search trips, trip details, seat map, create booking, my bookings |
| 7-8 | Admin Operations | Route management, trip management, vehicle management, driver assignment, notifications |
| 9-10 | AI and Dashboard | Optimization engine, optimization UI, admin dashboard metrics |
| 11-12 | Testing and Stabilization | Integration testing, concurrency testing for seats, bug fixing, validation hardening |
| 13 | Deployment and Demo Prep | Cloud deployment, seed demo data, test script, presentation script |
| 14 | Final Polish and Defense | Demo rehearsal, final report, screenshots, backup deployment plan |

### Suggested Team Split

| Role | Main Ownership |
| --- | --- |
| Student 1 | Frontend passenger flow |
| Student 2 | Backend API and database |
| Student 3 | Admin screens and dashboard |
| Student 4 | AI optimization and testing |
| Student 5 | QA, DevOps, documentation, shared support |

## 12. Risks and Simplifications

| Risk | Impact | Simplification |
| --- | --- | --- |
| AI scope becomes too complex | Delays core delivery | Keep optimization to stop sequencing on predefined routes only |
| No real transport company data | Weak demo realism | Seed realistic routes, stops, vehicles, bookings, and travel times |
| Seat booking race conditions | Double-booking bug | Use transaction and unique seat constraints |
| Email integration issues | Notification failure | Keep in-app notifications as primary proof of success |
| Map and traffic integration takes too long | Major scope increase | Use manual stop data and distance/time matrix |
| Full mobile app overloads team | Frontend delay | Build responsive web only |
| Payment gateway integration delays project | High integration risk | Exclude online payment from MVP |

### Final Simplification Rules

- Build for one shuttle operator only.
- Support 3 to 5 predefined routes for demo.
- Use approved pickup/dropoff stops instead of free-text addresses.
- Focus on CRUD + booking workflow + one optimization feature.
- Keep the UI clean and functional, not highly polished.

## 13. MVP Demo Scenario

The final system should support this full demo:

1. Admin creates stops, routes, vehicle, and driver.
2. Admin creates a trip and opens it for booking.
3. Passenger registers, logs in, searches for a trip, selects seats, and books.
4. System confirms the booking and stores notification history.
5. Admin views bookings and occupancy on dashboard.
6. Admin runs route optimization for the trip and applies the suggested stop order.
7. Driver views the assigned trip manifest.

If the team can perform this scenario smoothly, the project is successful.
