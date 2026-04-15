# Data Model and ERD: Shuttle Operations Platform

## Domain Overview

The data model is divided into five bounded areas:

- Identity and authorization
- Transport master data and scheduling
- Booking and trip execution
- Finance and reconciliation
- Optimization, notification, and audit support

## Mermaid ERD

```mermaid
erDiagram
    USERS ||--o{ TRIPS : drives
    USERS ||--o{ BOOKINGS : makes
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ CASH_SETTLEMENTS : submits
    USERS ||--o{ CASH_SETTLEMENTS : confirms
    USERS ||--o{ BANK_TRANSFER_VERIFICATIONS : verifies
    USERS ||--o{ AUDIT_LOGS : performs

    VEHICLES ||--o{ TRIPS : serves
    ROUTES ||--o{ ROUTE_STOPS : contains
    STOPS ||--o{ ROUTE_STOPS : referenced_by
    ROUTES ||--o{ TRIPS : schedules
    TRIPS ||--o{ TRIP_STOPS : contains
    STOPS ||--o{ TRIP_STOPS : referenced_by

    TRIPS ||--o{ BOOKINGS : sells
    BOOKINGS ||--o{ BOOKING_PASSENGERS : includes
    STOPS ||--o{ BOOKING_PASSENGERS : pickup_at
    STOPS ||--o{ BOOKING_PASSENGERS : dropoff_at

    TRIPS ||--o| CASH_SETTLEMENTS : settles
    BOOKINGS ||--o| BANK_TRANSFER_VERIFICATIONS : verifies

    TRIPS ||--o{ OPTIMIZATION_RUNS : optimized_by
    TRIPS ||--o{ TRIP_EVENTS : records
    BOOKINGS ||--o{ NOTIFICATIONS : triggers
    TRIPS ||--o{ NOTIFICATIONS : triggers
```

## Core Entity Catalog

### Users

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `full_name` | varchar(100) | Required |
| `phone` | varchar(20) | Unique |
| `email` | varchar(255) | Unique |
| `password_hash` | text | Server-generated only |
| `role` | enum/text | `PASSENGER`, `DRIVER`, `CASHIER`, `ACCOUNTANT`, `ADMIN`, `MANAGER` |
| `status` | enum/text | `ACTIVE`, `INACTIVE`, `LOCKED` |
| `created_at` | timestamptz | Audit field |
| `updated_at` | timestamptz | Audit field |

### Stops

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `code` | varchar(30) | Unique stop code |
| `name` | varchar(120) | Required |
| `province` | varchar(120) | Reporting field |
| `district` | varchar(120) | Reporting field |
| `address` | text | Human-readable |
| `latitude` | numeric(9,6) | Optional for map support |
| `longitude` | numeric(9,6) | Optional for map support |
| `status` | enum/text | `ACTIVE`, `INACTIVE` |

### Routes

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `code` | varchar(30) | Unique route code |
| `name` | varchar(150) | Display name |
| `origin_stop_id` | UUID | FK to `stops` |
| `destination_stop_id` | UUID | FK to `stops` |
| `base_price` | numeric(12,2) | Default fare |
| `estimated_duration_min` | int | Planning field |
| `status` | enum/text | `ACTIVE`, `INACTIVE` |

### Route Stops

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `route_id` | UUID | FK to `routes` |
| `stop_id` | UUID | FK to `stops` |
| `stop_order` | int | Must be unique within route |
| `pickup_allowed` | boolean | Business rule |
| `dropoff_allowed` | boolean | Business rule |
| `standard_offset_min` | int | Planned timing offset |

### Vehicles

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `plate_number` | varchar(20) | Unique |
| `vehicle_type` | varchar(50) | Example: 16-seat limousine |
| `model_name` | varchar(80) | Optional |
| `seat_capacity` | int | Required |
| `seat_layout_json` | jsonb | Seat positions, row/column, block flags |
| `status` | enum/text | `ACTIVE`, `INACTIVE`, `MAINTENANCE` |

### Trips

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `route_id` | UUID | FK to `routes` |
| `vehicle_id` | UUID | FK to `vehicles` |
| `driver_id` | UUID | FK to `users` |
| `departure_time` | timestamptz | Required |
| `estimated_arrival_time` | timestamptz | Planning field |
| `price` | numeric(12,2) | Can override route price |
| `status` | enum/text | `DRAFT`, `OPEN`, `FULL`, `CLOSED`, `IN_PROGRESS`, `COMPLETED`, `CANCELED` |
| `created_by` | UUID | FK to `users` |
| `note` | text | Ops note |

### Trip Stops

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `trip_id` | UUID | FK to `trips` |
| `stop_id` | UUID | FK to `stops` |
| `sequence_no` | int | Unique within trip |
| `planned_arrival_time` | timestamptz | Optional |
| `actual_arrival_time` | timestamptz | Optional |
| `actual_departure_time` | timestamptz | Optional |
| `optimized_by_ai` | boolean | True if sequence was optimized |
| `status` | enum/text | `PLANNED`, `ARRIVED`, `DEPARTED`, `SKIPPED` |

### Bookings

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `booking_code` | varchar(40) | Unique |
| `user_id` | UUID | FK to `users` |
| `trip_id` | UUID | FK to `trips` |
| `contact_name` | varchar(100) | Booking-level contact |
| `contact_phone` | varchar(20) | Booking-level contact |
| `total_seats` | int | Derived |
| `total_price` | numeric(12,2) | Derived |
| `payment_method` | enum/text | `CASH`, `BANK_TRANSFER` |
| `payment_status` | enum/text | `UNPAID`, `PAID`, `PARTIALLY_PAID`, `PENDING_VERIFICATION` |
| `status` | enum/text | `CONFIRMED`, `CANCELED`, `TRANSFERRED`, `COMPLETED` |
| `created_at` | timestamptz | Audit field |

### Booking Passengers

This entity replaces the simplistic `booking_seats` concept with a more precise
seat-passenger record.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `booking_id` | UUID | FK to `bookings` |
| `seat_number` | varchar(10) | Unique per trip among active passengers |
| `passenger_name` | varchar(100) | Required |
| `pickup_stop_id` | UUID | FK to `stops` |
| `dropoff_stop_id` | UUID | FK to `stops` |
| `fare_amount` | numeric(12,2) | Seat-level fare |
| `boarding_status` | enum/text | `PENDING`, `BOARDED`, `NO_SHOW`, `DROPPED_OFF` |
| `payment_status` | enum/text | `UNPAID`, `PAID`, `WAIVED` |

### Trip Events

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `trip_id` | UUID | FK to `trips` |
| `event_type` | enum/text | Delay, cancel, reassign, note, etc. |
| `summary` | text | Human-readable text |
| `created_by` | UUID | FK to `users` |
| `created_at` | timestamptz | Audit field |

### Cash Settlements

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `trip_id` | UUID | Unique FK to `trips` for MVP |
| `driver_id` | UUID | FK to `users` |
| `cashier_id` | UUID | FK to `users` |
| `expected_cash_amount` | numeric(12,2) | Derived from eligible cash bookings |
| `actual_cash_amount` | numeric(12,2) | Entered by driver or confirmed by cashier |
| `cashier_confirmed_amount` | numeric(12,2) | Final counted amount |
| `discrepancy_amount` | numeric(12,2) | Derived |
| `status` | enum/text | `SUBMITTED`, `MATCHED`, `SHORT`, `EXCESS`, `RETURNED` |
| `driver_submitted_at` | timestamptz | Required after submit |
| `cashier_confirmed_at` | timestamptz | Optional |
| `note` | text | Required on discrepancy |

### Bank Transfer Verifications

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `booking_id` | UUID | Unique FK to `bookings` |
| `verified_by` | UUID | FK to `users` |
| `verified_at` | timestamptz | Audit field |
| `reference_code` | varchar(80) | Transfer evidence |
| `status` | enum/text | `PENDING`, `VERIFIED`, `REJECTED` |
| `note` | text | Optional |

### Notifications

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `user_id` | UUID | FK to `users` |
| `booking_id` | UUID | Nullable FK |
| `trip_id` | UUID | Nullable FK |
| `type` | varchar(50) | Domain event type |
| `channel` | enum/text | `IN_APP`, `EMAIL` |
| `title` | varchar(150) | Required |
| `message` | text | Required |
| `status` | enum/text | `PENDING`, `SENT`, `FAILED` |
| `sent_at` | timestamptz | Optional |

### Optimization Runs

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `trip_id` | UUID | FK to `trips` |
| `algorithm_name` | varchar(80) | Example: `dijkstra_greedy_v1` |
| `input_summary_json` | jsonb | Explainability payload |
| `output_summary_json` | jsonb | Explainability payload |
| `distance_before_km` | numeric(10,2) | Optional |
| `distance_after_km` | numeric(10,2) | Optional |
| `time_before_min` | int | Optional |
| `time_after_min` | int | Optional |
| `accepted_by` | UUID | FK to `users` |
| `created_at` | timestamptz | Audit field |

### Audit Logs

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `actor_user_id` | UUID | FK to `users` |
| `action_type` | varchar(80) | Role change, settlement confirm, etc. |
| `target_type` | varchar(80) | Booking, trip, user, settlement |
| `target_id` | UUID | Related record |
| `payload_json` | jsonb | Minimal auditable summary |
| `created_at` | timestamptz | Audit field |

## Key State Transitions

### Trip Status

`DRAFT -> OPEN -> FULL/CLOSED -> IN_PROGRESS -> COMPLETED`

Alternative path:

`OPEN/CLOSED -> CANCELED`

### Booking Status

`CONFIRMED -> COMPLETED`

Alternative paths:

- `CONFIRMED -> CANCELED`
- `CONFIRMED -> TRANSFERRED`

### Settlement Status

`SUBMITTED -> MATCHED`

Alternative paths:

- `SUBMITTED -> SHORT`
- `SUBMITTED -> EXCESS`
- `SUBMITTED -> RETURNED`

## Integrity and Validation Rules

- `users.phone` and `users.email` must be unique.
- `vehicles.plate_number` must be unique.
- `routes.origin_stop_id` must differ from `routes.destination_stop_id`.
- `route_stops.stop_order` must be unique within one route.
- `trip_stops.sequence_no` must be unique within one trip.
- `bookings.booking_code` must be unique.
- Seat uniqueness must be enforced per trip for active booking passengers.
- Booking passenger `pickup_stop_id` must come before `dropoff_stop_id` in the
  trip or route stop order.
- `cash_settlements.trip_id` is unique for MVP.
- Negative finance amounts are invalid.
- Only eligible roles may write finance and governance data.
