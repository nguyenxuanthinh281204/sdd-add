# Use Case Catalog: Shuttle Operations Platform

This catalog contains approximately 200 use cases grouped into 4 implementation
iterations. Each iteration contains 50 use cases so the roadmap can be planned,
implemented, and validated incrementally.

## Iteration 1: Core Booking and Scheduling Foundation

### Identity and Access

- **UC-001** (`PASSENGER`): Register a passenger account with phone, email, and password.
- **UC-002** (`PASSENGER`): Log in with phone and password.
- **UC-003** (`PASSENGER`): Log in with email and password.
- **UC-004** (`PASSENGER`): View current profile after authentication.
- **UC-005** (`PASSENGER`): Update passenger contact information.
- **UC-006** (`ADMIN`): Create a driver account.
- **UC-007** (`ADMIN`): Create a cashier account.
- **UC-008** (`ADMIN`): Create an accountant account.
- **UC-009** (`ADMIN`): Deactivate a user account.
- **UC-010** (`SYSTEM`): Reject access when token is expired or invalid.

### Route and Master Data Setup

- **UC-011** (`ADMIN`): Create an approved stop.
- **UC-012** (`ADMIN`): Edit stop details.
- **UC-013** (`ADMIN`): Disable an inactive stop.
- **UC-014** (`ADMIN`): Create a route between two terminals.
- **UC-015** (`ADMIN`): Define route stop order.
- **UC-016** (`ADMIN`): Set pickup and dropoff permissions per stop.
- **UC-017** (`ADMIN`): Create a vehicle record.
- **UC-018** (`ADMIN`): Define vehicle seat layout.
- **UC-019** (`ADMIN`): Block unusable seats in a vehicle layout template.
- **UC-020** (`ADMIN`): View route and vehicle master data lists.

### Trip Scheduling

- **UC-021** (`ADMIN`): Create a draft trip from a route.
- **UC-022** (`ADMIN`): Assign a driver to a trip.
- **UC-023** (`ADMIN`): Assign a vehicle to a trip.
- **UC-024** (`SYSTEM`): Reject overlapping driver assignment.
- **UC-025** (`SYSTEM`): Reject overlapping vehicle assignment.
- **UC-026** (`ADMIN`): Set trip price.
- **UC-027** (`ADMIN`): Generate trip seat map from vehicle layout.
- **UC-028** (`ADMIN`): Publish a trip for booking.
- **UC-029** (`ADMIN`): Close a trip for booking manually.
- **UC-030** (`ADMIN`): Cancel a trip before departure.

### Passenger Search and Booking

- **UC-031** (`PASSENGER`): Search trips by origin, destination, and date.
- **UC-032** (`PASSENGER`): Filter search results by available seats.
- **UC-033** (`PASSENGER`): Open trip detail and review stop list.
- **UC-034** (`PASSENGER`): View seat map for an open trip.
- **UC-035** (`PASSENGER`): Choose one seat for a booking.
- **UC-036** (`PASSENGER`): Choose multiple seats in one booking.
- **UC-037** (`PASSENGER`): Enter passenger names for each seat.
- **UC-038** (`PASSENGER`): Select pickup and dropoff stops for each seat.
- **UC-039** (`SYSTEM`): Validate pickup occurs before dropoff.
- **UC-040** (`SYSTEM`): Confirm booking and generate booking code.

### Booking Self-Service and Notification

- **UC-041** (`PASSENGER`): View booking success screen.
- **UC-042** (`PASSENGER`): View list of own bookings.
- **UC-043** (`PASSENGER`): View booking details.
- **UC-044** (`PASSENGER`): Cancel booking before cutoff.
- **UC-045** (`SYSTEM`): Reject booking cancellation after trip start.
- **UC-046** (`SYSTEM`): Create in-app notification for booking confirmation.
- **UC-047** (`SYSTEM`): Attempt email notification after booking confirmation.
- **UC-048** (`ADMIN`): Review booking list for a trip.
- **UC-049** (`ADMIN`): Review occupancy for a route and date.
- **UC-050** (`SYSTEM`): Prevent duplicate seat sale under concurrent booking attempts.

## Iteration 2: Dispatch and Trip Execution

### Dispatch Console

- **UC-051** (`ADMIN`): View today's trip dispatch board.
- **UC-052** (`ADMIN`): Filter dispatch board by route.
- **UC-053** (`ADMIN`): Filter dispatch board by status.
- **UC-054** (`ADMIN`): Open trip execution detail.
- **UC-055** (`ADMIN`): Update trip status to `IN_PROGRESS`.
- **UC-056** (`ADMIN`): Update trip status to `COMPLETED`.
- **UC-057** (`ADMIN`): Mark trip as delayed.
- **UC-058** (`ADMIN`): Add operational note to a trip.
- **UC-059** (`ADMIN`): View trips requiring manual intervention.
- **UC-060** (`SYSTEM`): Notify impacted users after major trip status change.

### Driver Access and Manifest

- **UC-061** (`DRIVER`): Log in and open today's assigned trips.
- **UC-062** (`DRIVER`): View full passenger manifest for a trip.
- **UC-063** (`DRIVER`): View passenger contact phone on manifest.
- **UC-064** (`DRIVER`): View seat number per passenger.
- **UC-065** (`DRIVER`): View pickup and dropoff stop sequence.
- **UC-066** (`DRIVER`): View total seat count and occupied seats.
- **UC-067** (`DRIVER`): View which passengers are expected to pay cash.
- **UC-068** (`DRIVER`): View operational notes from dispatch.
- **UC-069** (`DRIVER`): View route map order as stop list.
- **UC-070** (`DRIVER`): Print or export manifest summary.

### Boarding and Stop Execution

- **UC-071** (`DRIVER`): Mark passenger as boarded.
- **UC-072** (`DRIVER`): Mark passenger as no-show.
- **UC-073** (`DRIVER`): Mark passenger as dropped off.
- **UC-074** (`DRIVER`): Mark stop as arrived.
- **UC-075** (`DRIVER`): Mark stop as departed.
- **UC-076** (`SYSTEM`): Count boarded passengers at trip level.
- **UC-077** (`SYSTEM`): Count no-show passengers at trip level.
- **UC-078** (`SYSTEM`): Prevent boarding updates after trip closure.
- **UC-079** (`DRIVER`): Reopen a stop execution entry before final submission if allowed.
- **UC-080** (`ADMIN`): Review live execution progress in back-office view.

### Service Change and Operational Adjustments

- **UC-081** (`ADMIN`): Reassign driver before departure.
- **UC-082** (`ADMIN`): Reassign vehicle before departure.
- **UC-083** (`ADMIN`): Move a passenger to another seat before boarding.
- **UC-084** (`ADMIN`): Block a seat on a future trip.
- **UC-085** (`ADMIN`): Unblock a seat on a future trip.
- **UC-086** (`ADMIN`): Transfer a booking to another trip with compatible route.
- **UC-087** (`ADMIN`): Split a booking into two bookings.
- **UC-088** (`ADMIN`): Merge passenger notes into trip manifest.
- **UC-089** (`SYSTEM`): Recompute seat availability after seat or trip changes.
- **UC-090** (`SYSTEM`): Preserve history of manual operational changes.

### Customer Service and Exceptions

- **UC-091** (`ADMIN`): Search bookings by code, phone, or passenger name.
- **UC-092** (`ADMIN`): Resolve duplicate customer inquiry.
- **UC-093** (`ADMIN`): Mark passenger as late arrival risk.
- **UC-094** (`ADMIN`): Mark trip as service recovery required.
- **UC-095** (`ADMIN`): Record complaint note linked to booking.
- **UC-096** (`ADMIN`): Record passenger-requested seat change.
- **UC-097** (`SYSTEM`): Notify passenger about trip cancellation.
- **UC-098** (`SYSTEM`): Notify passenger about departure time change.
- **UC-099** (`SYSTEM`): Notify passenger about reassigned seat or trip.
- **UC-100** (`MANAGER`): Review exception log for daily operations.

## Iteration 3: Finance, Settlement, and Reconciliation

### Payment State and Revenue Eligibility

- **UC-101** (`SYSTEM`): Mark booking payment method as cash.
- **UC-102** (`SYSTEM`): Mark booking payment method as bank transfer pending.
- **UC-103** (`ADMIN`): Change payment method before trip if policy allows.
- **UC-104** (`SYSTEM`): Mark booking payment status as unpaid.
- **UC-105** (`SYSTEM`): Mark booking payment status as paid.
- **UC-106** (`SYSTEM`): Mark booking payment status as partially paid if policy supports it.
- **UC-107** (`SYSTEM`): Exclude canceled seats from revenue totals.
- **UC-108** (`SYSTEM`): Exclude unpaid cash seats from reconciled cash totals.
- **UC-109** (`SYSTEM`): Include verified bank transfers in finance totals.
- **UC-110** (`ACCOUNTANT`): Review booking-level payment summary.

### Driver Cash Collection

- **UC-111** (`DRIVER`): See expected cash amount for assigned trip.
- **UC-112** (`DRIVER`): Mark a passenger as paid in cash.
- **UC-113** (`DRIVER`): Mark a passenger as not yet paid.
- **UC-114** (`DRIVER`): Add a note explaining unpaid passenger.
- **UC-115** (`DRIVER`): Submit end-of-trip expected cash total.
- **UC-116** (`DRIVER`): Submit actual cash handed over.
- **UC-117** (`DRIVER`): Submit settlement note.
- **UC-118** (`SYSTEM`): Reject settlement when trip is not completed.
- **UC-119** (`SYSTEM`): Lock settlement against unauthorized role.
- **UC-120** (`SYSTEM`): Derive trip discrepancy from expected versus actual amount.

### Cashier Settlement

- **UC-121** (`CASHIER`): View queue of trips waiting for settlement.
- **UC-122** (`CASHIER`): Open submitted settlement detail.
- **UC-123** (`CASHIER`): Confirm actual cash received.
- **UC-124** (`CASHIER`): Enter discrepancy reason.
- **UC-125** (`CASHIER`): Mark settlement as matched.
- **UC-126** (`CASHIER`): Mark settlement as short.
- **UC-127** (`CASHIER`): Mark settlement as excess.
- **UC-128** (`CASHIER`): Return settlement for correction if note is insufficient.
- **UC-129** (`SYSTEM`): Preserve both driver-submitted and cashier-confirmed values.
- **UC-130** (`MANAGER`): Review unresolved settlement discrepancies.

### Accountant Reconciliation

- **UC-131** (`ACCOUNTANT`): View daily finance summary by date.
- **UC-132** (`ACCOUNTANT`): Filter finance summary by route.
- **UC-133** (`ACCOUNTANT`): Filter finance summary by payment method.
- **UC-134** (`ACCOUNTANT`): Filter finance summary by discrepancy status.
- **UC-135** (`ACCOUNTANT`): Open trip-level reconciliation detail.
- **UC-136** (`ACCOUNTANT`): Verify a manual bank transfer against reference data.
- **UC-137** (`ACCOUNTANT`): Mark a bank transfer as rejected.
- **UC-138** (`ACCOUNTANT`): Add note to reconciliation result.
- **UC-139** (`ACCOUNTANT`): Mark daily reconciliation as reviewed.
- **UC-140** (`SYSTEM`): Flag trips with missing settlement or missing transfer verification.

### Finance Governance and Audit

- **UC-141** (`SYSTEM`): Write audit log when settlement is submitted.
- **UC-142** (`SYSTEM`): Write audit log when cashier confirms settlement.
- **UC-143** (`SYSTEM`): Write audit log when accountant verifies a transfer.
- **UC-144** (`ACCOUNTANT`): Export daily reconciliation report.
- **UC-145** (`MANAGER`): Review route-level revenue summary.
- **UC-146** (`MANAGER`): Review payment-method mix summary.
- **UC-147** (`MANAGER`): Review discrepancy trend summary.
- **UC-148** (`ADMIN`): Restrict finance data from passenger and driver views.
- **UC-149** (`SYSTEM`): Keep immutable timestamps for finance events.
- **UC-150** (`MANAGER`): Review audit trail for a disputed trip.

## Iteration 4: Optimization, Analytics, and Governance

### Optimization Inputs and Preparation

- **UC-151** (`ADMIN`): Maintain stop-to-stop travel time matrix.
- **UC-152** (`ADMIN`): Review route graph completeness.
- **UC-153** (`SYSTEM`): Identify stops with active booking demand.
- **UC-154** (`SYSTEM`): Exclude inactive bookings from optimization demand.
- **UC-155** (`SYSTEM`): Preserve pickup-before-dropoff constraint.
- **UC-156** (`SYSTEM`): Preserve fixed start and end terminals.
- **UC-157** (`ADMIN`): View current planned stop order.
- **UC-158** (`ADMIN`): Review optimization eligibility for a trip.
- **UC-159** (`SYSTEM`): Reject optimization for trip already in progress.
- **UC-160** (`SYSTEM`): Reject optimization when graph data is incomplete.

### Optimization Execution and Approval

- **UC-161** (`ADMIN`): Run optimization on a selected future trip.
- **UC-162** (`SYSTEM`): Calculate suggested stop order.
- **UC-163** (`SYSTEM`): Compute before-and-after estimated duration.
- **UC-164** (`SYSTEM`): Compute before-and-after estimated distance.
- **UC-165** (`ADMIN`): Review optimization rationale and metrics.
- **UC-166** (`ADMIN`): Accept optimization result.
- **UC-167** (`ADMIN`): Reject optimization result.
- **UC-168** (`SYSTEM`): Save optimization run history.
- **UC-169** (`SYSTEM`): Update trip stop sequence after approval.
- **UC-170** (`MANAGER`): Review optimization benefit report by route.

### Analytics and KPI Dashboards

- **UC-171** (`ADMIN`): View dashboard cards for trips, bookings, and occupancy.
- **UC-172** (`ADMIN`): View revenue estimate dashboard.
- **UC-173** (`ADMIN`): View canceled trip and canceled booking counts.
- **UC-174** (`ADMIN`): View route performance by occupancy.
- **UC-175** (`ADMIN`): View low-occupancy trip list.
- **UC-176** (`MANAGER`): View discrepancy KPI panel.
- **UC-177** (`MANAGER`): View delay and exception KPI panel.
- **UC-178** (`MANAGER`): Filter dashboards by date range.
- **UC-179** (`MANAGER`): Filter dashboards by route.
- **UC-180** (`SYSTEM`): Refresh dashboard aggregates after major data changes.

### Governance, Security, and Administration

- **UC-181** (`ADMIN`): Change user role under authorized policy.
- **UC-182** (`SYSTEM`): Reject role escalation without sufficient permission.
- **UC-183** (`ADMIN`): View audit log list.
- **UC-184** (`ADMIN`): Filter audit log by actor or action.
- **UC-185** (`MANAGER`): Access read-only governance reports.
- **UC-186** (`SYSTEM`): Restrict configuration screens from manager role.
- **UC-187** (`ADMIN`): Configure booking cutoff policy.
- **UC-188** (`ADMIN`): Configure settlement discrepancy tolerance policy.
- **UC-189** (`ADMIN`): Configure notification templates or message content.
- **UC-190** (`SYSTEM`): Record policy change history.

### Reporting, Integration Readiness, and Delivery Support

- **UC-191** (`ADMIN`): Export passenger manifest for a trip.
- **UC-192** (`ACCOUNTANT`): Export finance summary for a date range.
- **UC-193** (`MANAGER`): Export route performance report.
- **UC-194** (`SYSTEM`): Provide API-ready contract definitions for core modules.
- **UC-195** (`SYSTEM`): Provide seed data support for demo scenarios.
- **UC-196** (`SYSTEM`): Support backup/export of daily operational data.
- **UC-197** (`QA`): Execute end-to-end validation scenario for iteration release.
- **UC-198** (`QA`): Execute concurrency validation for duplicate seat prevention.
- **UC-199** (`QA`): Execute role-permission regression validation.
- **UC-200** (`MANAGER`): Sign off an iteration after business acceptance review.
