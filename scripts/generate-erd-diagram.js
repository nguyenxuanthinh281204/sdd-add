#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const DEFAULT_INPUT = path.join(
  "specs",
  "001-shuttle-ops-platform",
  "database-schema.sql"
);
const DEFAULT_OUTPUT = path.join("diagrams", "erd-diagram.mmd");

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function ensureInputExists(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`Input file not found: ${filePath}`);
    process.exit(1);
  }
}

function buildErdDiagram() {
  return `---
title: Shuttle Operations Platform - ERD
---
erDiagram
  USERS ||--o{ TRIPS : drives
  USERS ||--o{ TRIPS : creates
  USERS ||--o{ BOOKINGS : makes
  USERS ||--o{ TRIP_EVENTS : records
  USERS ||--o{ CASH_SETTLEMENTS : submits
  USERS o|--o{ CASH_SETTLEMENTS : confirms
  USERS o|--o{ BANK_TRANSFER_VERIFICATIONS : verifies
  USERS ||--o{ NOTIFICATIONS : receives
  USERS o|--o{ OPTIMIZATION_RUNS : accepts
  USERS ||--o{ AUDIT_LOGS : performs

  STOPS ||--o{ ROUTES : origin_of
  STOPS ||--o{ ROUTES : destination_of
  STOPS ||--o{ ROUTE_STOPS : referenced_by
  STOPS ||--o{ STOP_TRAVEL_MATRIX : origin_of
  STOPS ||--o{ STOP_TRAVEL_MATRIX : destination_of
  STOPS ||--o{ TRIP_STOPS : referenced_by
  STOPS ||--o{ BOOKING_PASSENGERS : pickup_at
  STOPS ||--o{ BOOKING_PASSENGERS : dropoff_at

  ROUTES ||--o{ ROUTE_STOPS : contains
  ROUTES ||--o{ TRIPS : schedules

  VEHICLES ||--o{ TRIPS : serves

  TRIPS ||--o{ TRIP_STOPS : contains
  TRIPS ||--o{ BOOKINGS : sells
  TRIPS ||--o{ TRIP_EVENTS : records
  TRIPS ||--o| CASH_SETTLEMENTS : settles
  TRIPS o|--o{ NOTIFICATIONS : references
  TRIPS ||--o{ OPTIMIZATION_RUNS : optimized_by

  BOOKINGS ||--o{ BOOKING_PASSENGERS : includes
  BOOKINGS ||--o| BANK_TRANSFER_VERIFICATIONS : verifies
  BOOKINGS o|--o{ NOTIFICATIONS : references
`;
}

function main() {
  const inputPath = path.resolve(process.cwd(), process.argv[2] || DEFAULT_INPUT);
  const outputPath = path.resolve(process.cwd(), process.argv[3] || DEFAULT_OUTPUT);

  ensureInputExists(inputPath);

  const diagram = buildErdDiagram();
  ensureDir(outputPath);
  fs.writeFileSync(outputPath, diagram, "utf8");

  console.log(`Generated Mermaid ERD at ${outputPath}`);
}

main();
