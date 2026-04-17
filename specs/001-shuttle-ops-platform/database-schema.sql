-- Optimized database schema for Shuttle Operations Platform
-- Target: PostgreSQL 16

create extension if not exists pgcrypto;
create extension if not exists btree_gist;
create extension if not exists citext;

create table users (
    id uuid primary key default gen_random_uuid(),
    full_name varchar(100) not null,
    phone varchar(20) not null,
    email citext not null,
    password_hash text not null,
    role varchar(30) not null check (role in (
        'PASSENGER', 'DRIVER', 'CASHIER', 'ACCOUNTANT', 'ADMIN', 'MANAGER'
    )),
    status varchar(20) not null check (status in ('ACTIVE', 'INACTIVE', 'LOCKED')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (phone),
    unique (email)
);

create table stops (
    id uuid primary key default gen_random_uuid(),
    code varchar(30) not null,
    name varchar(120) not null,
    province varchar(120) not null,
    district varchar(120),
    address text,
    latitude numeric(9, 6),
    longitude numeric(9, 6),
    status varchar(20) not null check (status in ('ACTIVE', 'INACTIVE')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (code),
    check (latitude is null or latitude between -90 and 90),
    check (longitude is null or longitude between -180 and 180)
);

create table routes (
    id uuid primary key default gen_random_uuid(),
    code varchar(30) not null,
    name varchar(150) not null,
    origin_stop_id uuid not null references stops(id),
    destination_stop_id uuid not null references stops(id),
    base_price numeric(12, 2) not null check (base_price > 0),
    estimated_duration_min integer check (estimated_duration_min is null or estimated_duration_min > 0),
    status varchar(20) not null check (status in ('ACTIVE', 'INACTIVE')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (code),
    check (origin_stop_id <> destination_stop_id)
);

create table route_stops (
    id uuid primary key default gen_random_uuid(),
    route_id uuid not null references routes(id) on delete cascade,
    stop_id uuid not null references stops(id),
    stop_order integer not null check (stop_order > 0),
    pickup_allowed boolean not null default true,
    dropoff_allowed boolean not null default true,
    standard_offset_min integer not null default 0 check (standard_offset_min >= 0),
    created_at timestamptz not null default now(),
    unique (route_id, stop_order),
    unique (route_id, stop_id)
);

create table stop_travel_matrix (
    id uuid primary key default gen_random_uuid(),
    origin_stop_id uuid not null references stops(id),
    destination_stop_id uuid not null references stops(id),
    distance_km numeric(10, 2) not null check (distance_km > 0),
    estimated_duration_min integer not null check (estimated_duration_min > 0),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (origin_stop_id, destination_stop_id),
    check (origin_stop_id <> destination_stop_id)
);

create table vehicles (
    id uuid primary key default gen_random_uuid(),
    plate_number varchar(20) not null,
    vehicle_type varchar(50) not null,
    model_name varchar(80),
    seat_capacity integer not null check (seat_capacity > 0),
    seat_layout_json jsonb not null,
    status varchar(20) not null check (status in ('ACTIVE', 'INACTIVE', 'MAINTENANCE')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (plate_number),
    check (jsonb_typeof(seat_layout_json) = 'array')
);

create table trips (
    id uuid primary key default gen_random_uuid(),
    route_id uuid not null references routes(id),
    vehicle_id uuid not null references vehicles(id),
    driver_id uuid not null references users(id),
    departure_time timestamptz not null,
    estimated_arrival_time timestamptz not null,
    price numeric(12, 2) not null check (price > 0),
    available_seats integer check (available_seats is null or available_seats >= 0),
    status varchar(20) not null check (status in (
        'DRAFT', 'OPEN', 'FULL', 'CLOSED', 'IN_PROGRESS', 'COMPLETED', 'CANCELED'
    )),
    created_by uuid not null references users(id),
    note text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    service_window tstzrange generated always as (
        tstzrange(departure_time, estimated_arrival_time, '[)')
    ) stored,
    check (estimated_arrival_time > departure_time)
);

alter table trips
    add constraint trips_no_driver_overlap
    exclude using gist (
        driver_id with =,
        service_window with &&
    )
    where (status in ('OPEN', 'FULL', 'CLOSED', 'IN_PROGRESS'));

alter table trips
    add constraint trips_no_vehicle_overlap
    exclude using gist (
        vehicle_id with =,
        service_window with &&
    )
    where (status in ('OPEN', 'FULL', 'CLOSED', 'IN_PROGRESS'));

create table trip_stops (
    id uuid primary key default gen_random_uuid(),
    trip_id uuid not null references trips(id) on delete cascade,
    stop_id uuid not null references stops(id),
    sequence_no integer not null check (sequence_no > 0),
    planned_arrival_time timestamptz,
    planned_departure_time timestamptz,
    actual_arrival_time timestamptz,
    actual_departure_time timestamptz,
    optimized_by_ai boolean not null default false,
    status varchar(20) not null check (status in ('PLANNED', 'ARRIVED', 'DEPARTED', 'SKIPPED')),
    created_at timestamptz not null default now(),
    unique (trip_id, sequence_no),
    unique (trip_id, stop_id),
    check (
        planned_arrival_time is null
        or planned_departure_time is null
        or planned_departure_time >= planned_arrival_time
    ),
    check (
        actual_arrival_time is null
        or actual_departure_time is null
        or actual_departure_time >= actual_arrival_time
    )
);

create table bookings (
    id uuid primary key default gen_random_uuid(),
    booking_code varchar(40) not null,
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
    status varchar(30) not null check (status in (
        'PENDING_CONFIRMATION', 'CONFIRMED', 'CANCELED', 'TRANSFERRED', 'COMPLETED'
    )),
    canceled_at timestamptz,
    cancellation_reason text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (id, trip_id),
    unique (booking_code),
    check (
        (canceled_at is null and cancellation_reason is null)
        or (canceled_at is not null and cancellation_reason is not null)
    )
);

create table booking_passengers (
    id uuid primary key default gen_random_uuid(),
    booking_id uuid not null,
    trip_id uuid not null,
    seat_number varchar(10) not null,
    passenger_name varchar(100) not null,
    pickup_stop_id uuid not null references stops(id),
    dropoff_stop_id uuid not null references stops(id),
    fare_amount numeric(12, 2) not null check (fare_amount >= 0),
    passenger_status varchar(20) not null check (passenger_status in (
        'ACTIVE', 'CANCELED', 'TRANSFERRED', 'COMPLETED'
    )),
    boarding_status varchar(20) not null check (boarding_status in (
        'PENDING', 'BOARDED', 'NO_SHOW', 'DROPPED_OFF'
    )),
    payment_status varchar(20) not null check (payment_status in (
        'UNPAID', 'PAID', 'WAIVED'
    )),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    foreign key (booking_id, trip_id) references bookings(id, trip_id) on delete cascade,
    check (pickup_stop_id <> dropoff_stop_id)
);

create unique index uq_booking_passengers_active_trip_seat
    on booking_passengers(trip_id, seat_number)
    where passenger_status = 'ACTIVE';

create table trip_events (
    id uuid primary key default gen_random_uuid(),
    trip_id uuid not null references trips(id) on delete cascade,
    event_type varchar(50) not null,
    summary text not null,
    metadata_json jsonb,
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
    discrepancy_reason text,
    driver_submitted_at timestamptz not null,
    cashier_confirmed_at timestamptz,
    note text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    check (
        discrepancy_amount = actual_cash_amount - expected_cash_amount
    ),
    check (
        cashier_confirmed_at is null or cashier_id is not null
    ),
    check (
        discrepancy_amount = 0
        or discrepancy_reason is not null
    )
);

create table bank_transfer_verifications (
    id uuid primary key default gen_random_uuid(),
    booking_id uuid not null unique references bookings(id),
    verified_by uuid references users(id),
    verified_at timestamptz,
    reference_code varchar(80),
    status varchar(20) not null check (status in ('PENDING', 'VERIFIED', 'REJECTED')),
    note text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    check (
        (status = 'PENDING' and verified_by is null and verified_at is null)
        or (status in ('VERIFIED', 'REJECTED') and verified_by is not null and verified_at is not null)
    )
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
    failure_reason text,
    created_at timestamptz not null default now(),
    check (
        booking_id is not null or trip_id is not null
    ),
    check (
        sent_at is null or status = 'SENT'
    )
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
    accepted_at timestamptz,
    created_at timestamptz not null default now(),
    check (
        distance_before_km is null or distance_before_km >= 0
    ),
    check (
        distance_after_km is null or distance_after_km >= 0
    ),
    check (
        time_before_min is null or time_before_min >= 0
    ),
    check (
        time_after_min is null or time_after_min >= 0
    ),
    check (
        (accepted_by is null and accepted_at is null)
        or (accepted_by is not null and accepted_at is not null)
    )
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

create index idx_users_role_status on users(role, status);
create index idx_stops_status on stops(status);
create index idx_routes_status on routes(status);
create index idx_route_stops_route_order on route_stops(route_id, stop_order);
create index idx_stop_travel_matrix_origin on stop_travel_matrix(origin_stop_id, is_active);
create index idx_stop_travel_matrix_destination on stop_travel_matrix(destination_stop_id, is_active);
create index idx_vehicles_status on vehicles(status);
create index idx_trips_route_departure on trips(route_id, departure_time);
create index idx_trips_driver_departure on trips(driver_id, departure_time desc);
create index idx_trips_vehicle_departure on trips(vehicle_id, departure_time desc);
create index idx_trips_status_departure on trips(status, departure_time);
create index idx_trip_stops_trip_sequence on trip_stops(trip_id, sequence_no);
create index idx_bookings_trip_status on bookings(trip_id, status);
create index idx_bookings_user_created on bookings(user_id, created_at desc);
create index idx_bookings_payment on bookings(payment_method, payment_status);
create index idx_booking_passengers_booking_id on booking_passengers(booking_id);
create index idx_booking_passengers_trip_status on booking_passengers(trip_id, passenger_status, boarding_status);
create index idx_booking_passengers_pickup_dropoff on booking_passengers(pickup_stop_id, dropoff_stop_id);
create index idx_trip_events_trip_created on trip_events(trip_id, created_at desc);
create index idx_cash_settlements_status on cash_settlements(status, driver_submitted_at desc);
create index idx_cash_settlements_driver on cash_settlements(driver_id, driver_submitted_at desc);
create index idx_bank_transfer_verifications_status on bank_transfer_verifications(status, created_at desc);
create index idx_notifications_user_status on notifications(user_id, status, created_at desc);
create index idx_optimization_runs_trip_created on optimization_runs(trip_id, created_at desc);
create index idx_audit_logs_actor_created on audit_logs(actor_user_id, created_at desc);
create index idx_audit_logs_target on audit_logs(target_type, target_id, created_at desc);
