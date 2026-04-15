-- Database schema skeleton for Shuttle Operations Platform
-- Target: PostgreSQL 16

create extension if not exists pgcrypto;

create table users (
    id uuid primary key default gen_random_uuid(),
    full_name varchar(100) not null,
    phone varchar(20) not null unique,
    email varchar(255) not null unique,
    password_hash text not null,
    role varchar(30) not null check (role in (
        'PASSENGER', 'DRIVER', 'CASHIER', 'ACCOUNTANT', 'ADMIN', 'MANAGER'
    )),
    status varchar(20) not null check (status in ('ACTIVE', 'INACTIVE', 'LOCKED')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table stops (
    id uuid primary key default gen_random_uuid(),
    code varchar(30) not null unique,
    name varchar(120) not null,
    province varchar(120) not null,
    district varchar(120),
    address text,
    latitude numeric(9, 6),
    longitude numeric(9, 6),
    status varchar(20) not null check (status in ('ACTIVE', 'INACTIVE')),
    created_at timestamptz not null default now()
);

create table routes (
    id uuid primary key default gen_random_uuid(),
    code varchar(30) not null unique,
    name varchar(150) not null,
    origin_stop_id uuid not null references stops(id),
    destination_stop_id uuid not null references stops(id),
    base_price numeric(12, 2) not null check (base_price > 0),
    estimated_duration_min integer,
    status varchar(20) not null check (status in ('ACTIVE', 'INACTIVE')),
    created_at timestamptz not null default now(),
    check (origin_stop_id <> destination_stop_id)
);

create table route_stops (
    id uuid primary key default gen_random_uuid(),
    route_id uuid not null references routes(id) on delete cascade,
    stop_id uuid not null references stops(id),
    stop_order integer not null,
    pickup_allowed boolean not null default true,
    dropoff_allowed boolean not null default true,
    standard_offset_min integer not null default 0,
    unique (route_id, stop_order),
    unique (route_id, stop_id)
);

create table vehicles (
    id uuid primary key default gen_random_uuid(),
    plate_number varchar(20) not null unique,
    vehicle_type varchar(50) not null,
    model_name varchar(80),
    seat_capacity integer not null check (seat_capacity > 0),
    seat_layout_json jsonb not null,
    status varchar(20) not null check (status in ('ACTIVE', 'INACTIVE', 'MAINTENANCE')),
    created_at timestamptz not null default now()
);

create table trips (
    id uuid primary key default gen_random_uuid(),
    route_id uuid not null references routes(id),
    vehicle_id uuid not null references vehicles(id),
    driver_id uuid not null references users(id),
    departure_time timestamptz not null,
    estimated_arrival_time timestamptz,
    price numeric(12, 2) not null check (price > 0),
    status varchar(20) not null check (status in (
        'DRAFT', 'OPEN', 'FULL', 'CLOSED', 'IN_PROGRESS', 'COMPLETED', 'CANCELED'
    )),
    created_by uuid not null references users(id),
    note text,
    created_at timestamptz not null default now()
);

create table trip_stops (
    id uuid primary key default gen_random_uuid(),
    trip_id uuid not null references trips(id) on delete cascade,
    stop_id uuid not null references stops(id),
    sequence_no integer not null,
    planned_arrival_time timestamptz,
    actual_arrival_time timestamptz,
    actual_departure_time timestamptz,
    optimized_by_ai boolean not null default false,
    status varchar(20) not null check (status in ('PLANNED', 'ARRIVED', 'DEPARTED', 'SKIPPED')),
    unique (trip_id, sequence_no)
);

create table bookings (
    id uuid primary key default gen_random_uuid(),
    booking_code varchar(40) not null unique,
    user_id uuid not null references users(id),
    trip_id uuid not null references trips(id),
    contact_name varchar(100) not null,
    contact_phone varchar(20) not null,
    total_seats integer not null check (total_seats > 0),
    total_price numeric(12, 2) not null check (total_price >= 0),
    payment_method varchar(30) not null check (payment_method in ('CASH', 'BANK_TRANSFER')),
    payment_status varchar(30) not null check (payment_status in (
        'UNPAID', 'PAID', 'PARTIALLY_PAID', 'PENDING_VERIFICATION'
    )),
    status varchar(30) not null check (status in ('CONFIRMED', 'CANCELED', 'TRANSFERRED', 'COMPLETED')),
    created_at timestamptz not null default now()
);

create table booking_passengers (
    id uuid primary key default gen_random_uuid(),
    booking_id uuid not null references bookings(id) on delete cascade,
    seat_number varchar(10) not null,
    passenger_name varchar(100) not null,
    pickup_stop_id uuid not null references stops(id),
    dropoff_stop_id uuid not null references stops(id),
    fare_amount numeric(12, 2) not null check (fare_amount >= 0),
    boarding_status varchar(20) not null check (boarding_status in (
        'PENDING', 'BOARDED', 'NO_SHOW', 'DROPPED_OFF'
    )),
    payment_status varchar(20) not null check (payment_status in (
        'UNPAID', 'PAID', 'WAIVED'
    )),
    created_at timestamptz not null default now()
);

create table trip_events (
    id uuid primary key default gen_random_uuid(),
    trip_id uuid not null references trips(id) on delete cascade,
    event_type varchar(50) not null,
    summary text not null,
    created_by uuid not null references users(id),
    created_at timestamptz not null default now()
);

create table cash_settlements (
    id uuid primary key default gen_random_uuid(),
    trip_id uuid not null unique references trips(id),
    driver_id uuid not null references users(id),
    cashier_id uuid references users(id),
    expected_cash_amount numeric(12, 2) not null check (expected_cash_amount >= 0),
    actual_cash_amount numeric(12, 2) not null check (actual_cash_amount >= 0),
    cashier_confirmed_amount numeric(12, 2) check (cashier_confirmed_amount >= 0),
    discrepancy_amount numeric(12, 2) not null,
    status varchar(20) not null check (status in ('SUBMITTED', 'MATCHED', 'SHORT', 'EXCESS', 'RETURNED')),
    driver_submitted_at timestamptz not null,
    cashier_confirmed_at timestamptz,
    note text,
    created_at timestamptz not null default now()
);

create table bank_transfer_verifications (
    id uuid primary key default gen_random_uuid(),
    booking_id uuid not null unique references bookings(id),
    verified_by uuid references users(id),
    verified_at timestamptz,
    reference_code varchar(80),
    status varchar(20) not null check (status in ('PENDING', 'VERIFIED', 'REJECTED')),
    note text,
    created_at timestamptz not null default now()
);

create table notifications (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id),
    booking_id uuid references bookings(id),
    trip_id uuid references trips(id),
    type varchar(50) not null,
    channel varchar(20) not null check (channel in ('IN_APP', 'EMAIL')),
    title varchar(150) not null,
    message text not null,
    status varchar(20) not null check (status in ('PENDING', 'SENT', 'FAILED')),
    sent_at timestamptz,
    created_at timestamptz not null default now()
);

create table optimization_runs (
    id uuid primary key default gen_random_uuid(),
    trip_id uuid not null references trips(id),
    algorithm_name varchar(80) not null,
    input_summary_json jsonb not null,
    output_summary_json jsonb not null,
    distance_before_km numeric(10, 2),
    distance_after_km numeric(10, 2),
    time_before_min integer,
    time_after_min integer,
    accepted_by uuid references users(id),
    created_at timestamptz not null default now()
);

create table audit_logs (
    id uuid primary key default gen_random_uuid(),
    actor_user_id uuid not null references users(id),
    action_type varchar(80) not null,
    target_type varchar(80) not null,
    target_id uuid not null,
    payload_json jsonb,
    created_at timestamptz not null default now()
);

create index idx_trips_departure_time on trips(departure_time);
create index idx_bookings_trip_id on bookings(trip_id);
create index idx_booking_passengers_booking_id on booking_passengers(booking_id);
create index idx_notifications_user_id on notifications(user_id);
create index idx_trip_events_trip_id on trip_events(trip_id);
