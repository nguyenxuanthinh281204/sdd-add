# Feature Specification: User Authentication

## 1. Overview

### Feature objective

Provide secure authentication for the three defined system roles:

- `PASSENGER` can self-register and log in
- `DRIVER` can log in using an account created by `ADMIN`
- `ADMIN` can log in using a seeded or admin-managed account

This feature covers:

- Passenger registration
- Login using phone or email plus password
- JWT-based authentication
- Retrieval of current authenticated user profile via `/api/v1/me`
- Role-based access enforcement support for protected endpoints

### Target users

| Role | Supported in this feature |
| --- | --- |
| `PASSENGER` | Self-registration, login, current profile retrieval |
| `DRIVER` | Login, current profile retrieval |
| `ADMIN` | Login, current profile retrieval |

### Business value

- Enables passengers to enter the booking flow without manual admin setup
- Protects admin and driver functions with role-based access
- Establishes a consistent identity model for bookings, notifications, and dashboard access
- Prevents unauthorized access to sensitive operational data

## 2. User Stories

### Normal flows

- As a `PASSENGER`, I want to register with my name, phone, email, and password, so that I can book shuttle trips.
- As a `PASSENGER`, I want to log in with my phone or email and password, so that I can access my bookings.
- As a `DRIVER`, I want to log in with my assigned account, so that I can view my trip assignments.
- As an `ADMIN`, I want to log in securely, so that I can manage trips, routes, vehicles, and users.
- As an authenticated user, I want the app to load my profile from `/api/v1/me`, so that the UI can show the correct screens for my role.

### Edge cases

- As a `PASSENGER`, I want clear feedback when my phone number is already registered, so that I know I must log in instead.
- As a user, I want clear feedback when my email is already registered, so that I can avoid duplicate accounts.
- As a user, I want clear feedback when my password is invalid during registration, so that I can correct it immediately.
- As a user, I want login to fail safely when my credentials are wrong, so that the system does not expose whether an account exists.
- As a user, I want login to be blocked when my account is inactive, so that only active accounts can access the system.
- As a user with an expired or invalid token, I want the app to redirect me to login, so that I can re-authenticate cleanly.

## 3. User Flow (Frontend Perspective)

### 3.1 Registration success flow

1. User opens the `Register` screen.
2. UI shows fields: `fullName`, `phone`, `email`, `password`.
3. User enters values.
4. Client-side validation runs on blur and on submit.
5. User clicks `Create account`.
6. Submit button enters loading state and becomes disabled.
7. Frontend sends `POST /api/v1/auth/register`.
8. On success, UI shows success message: `Registration successful`.
9. Frontend navigates to `Login`.
10. Login form may prefill the submitted phone or email for convenience.

### 3.2 Registration error flow

1. User submits invalid or duplicate data.
2. UI keeps the user on the `Register` screen.
3. Field-level errors are shown inline for validation failures.
4. Server business errors are shown as a form-level error banner.
5. Password field is cleared after server rejection for safety.
6. Submit button returns to enabled state after the response is handled.

### 3.3 Login success flow

1. User opens the `Login` screen.
2. UI shows fields: `identifier`, `password`.
3. User enters phone or email into `identifier`.
4. User clicks `Login`.
5. Submit button enters loading state and becomes disabled.
6. Frontend sends `POST /api/v1/auth/login`.
7. On success, frontend stores JWT in secure client storage appropriate for the chosen architecture.
8. Frontend immediately calls `GET /api/v1/me` or uses the returned user payload.
9. Frontend redirects by role:
   - `PASSENGER` -> Passenger Home/Search
   - `DRIVER` -> Driver Trip View
   - `ADMIN` -> Admin Dashboard

### 3.4 Login error flow

1. User submits invalid credentials or an inactive account tries to log in.
2. UI remains on the `Login` screen.
3. If the response is `INVALID_CREDENTIALS`, show a generic error message without confirming whether the identifier exists.
4. If the response is `ACCOUNT_INACTIVE`, show a clear blocking message.
5. Password field is cleared after a failed login.
6. Submit button returns to enabled state.

### 3.5 App bootstrap flow for protected pages

1. User opens the app with a stored token.
2. Frontend enters authentication loading state.
3. Frontend sends `GET /api/v1/me`.
4. If valid, app loads the user context and renders the role-appropriate layout.
5. If token is missing, expired, invalid, or the account is inactive, frontend clears local auth state and navigates to `Login`.

### 3.6 Empty states

- Register screen initial state: all fields empty, no validation errors, submit button disabled until required fields are present.
- Login screen initial state: identifier and password empty, no server error shown.
- Guest state: if no token exists and a protected route is requested, redirect to `Login` with a message such as `Please log in to continue`.

## 4. System Flow (Backend Processing)

### 4.1 `POST /api/v1/auth/register`

1. Validate input.
   - `fullName`: required, trimmed, 2 to 100 characters after trim
   - `phone`: required, trimmed, must match `^(0\\d{9}|\\+84\\d{9})$`
   - `email`: required, trimmed, valid email format, maximum 255 characters
   - `password`: required, minimum 8 characters, at least one letter and one number
2. Normalize input.
   - `fullName`: trim outer whitespace and collapse repeated internal spaces to a single space
   - `phone`: remove spaces, convert `+84xxxxxxxxx` into canonical `0xxxxxxxxx` format before storage and lookup
   - `email`: trim and lowercase before storage and lookup
3. Check business rules.
   - Self-registration can create only `PASSENGER`
   - `phone` must be unique
   - `email` must be unique
4. Query database for existing `users.phone` and `users.email` for user-friendly conflict detection.
5. Handle concurrency.
   - No explicit row lock is required
   - Final conflict prevention relies on database unique constraints on `users.phone` and `users.email`
6. Apply transaction.
   - A single-row insert is atomic; an explicit multi-statement transaction is not required for MVP
7. Persist data.
   - Hash password using bcrypt or Argon2 before insert
   - Insert into `users` with:
     - `full_name`
     - `phone`
     - `email`
     - `password_hash`
     - `role = PASSENGER`
     - `status = ACTIVE`
     - `created_at = now()`
8. Trigger side effects.
   - Write application log for registration success or failure
9. Return response.
   - `201 Created` with sanitized user payload
   - Never return `password_hash`

### 4.2 `POST /api/v1/auth/login`

1. Validate input.
   - `identifier`: required, non-empty string
   - `password`: required, non-empty string
2. Normalize input.
   - If `identifier` matches phone pattern, canonicalize to `0xxxxxxxxx`
   - Otherwise lowercase and trim for email lookup
3. Check business rules.
   - Only existing users can log in
   - User `status` must be `ACTIVE`
4. Query database.
   - Find one user by canonical phone or lowercased email
5. Handle concurrency.
   - Login is read-only; no lock is required
   - Latest stored `status` is authoritative at login time
6. Apply transaction.
   - No transaction required
7. Persist data.
   - No user row update is required for MVP
8. Trigger side effects.
   - Verify submitted password against `password_hash`
   - Write application log for every login attempt with result type: success, invalid credentials, inactive account
   - Generate JWT containing user id and role
9. Return response.
   - `200 OK` with token and sanitized user payload
   - `401 Unauthorized` for invalid credentials
   - `403 Forbidden` for inactive account

### 4.3 `GET /api/v1/me`

1. Validate input.
   - `Authorization` header must exist with `Bearer <token>`
2. Check business rules.
   - Token must be valid and not expired
   - User id in token must refer to an existing user
   - User `status` must be `ACTIVE`
3. Query database.
   - Load current `users` row by token user id
4. Handle concurrency.
   - The database row is the source of truth for current status and role
   - If a user was deactivated after token issuance, the request must be rejected
5. Apply transaction.
   - No transaction required
6. Persist data.
   - No persistence required
7. Trigger side effects.
   - None required beyond request logging
8. Return response.
   - `200 OK` with sanitized current user profile
   - `401 Unauthorized` for missing, malformed, expired, or invalid token
   - `403 Forbidden` if account exists but is inactive

### 4.4 Authorization middleware behavior for all protected endpoints

1. Parse and verify JWT signature and expiry.
2. Extract `userId` and `role` claims.
3. Load current user from database by `id`.
4. Reject request if user is missing.
5. Reject request if `status != ACTIVE`.
6. Reject request if the current database `role` does not match the required role.
7. Attach sanitized auth context to the request.

This step is mandatory so that role or status changes made after token issuance are enforced immediately.

## 5. Functional Requirements

### FR-AUTH-01 Registration

- The system shall provide `POST /api/v1/auth/register` for passenger self-registration.
- The registration request shall accept only `fullName`, `phone`, `email`, and `password`.
- The system shall create new self-registered users with `role = PASSENGER` only.
- The system shall store passwords only as hashed values in `password_hash`.
- The system shall reject duplicate `phone` values.
- The system shall reject duplicate `email` values.
- The system shall not return `password_hash` in any response.

### FR-AUTH-02 Login

- The system shall provide `POST /api/v1/auth/login`.
- The login request shall accept `identifier` and `password`.
- `identifier` shall support either the user's phone or email.
- The system shall authenticate against the stored hashed password.
- The system shall issue a JWT containing at least `userId` and `role`.
- The login response shall include a sanitized user object.
- The system shall reject login when credentials are invalid.
- The system shall reject login when `users.status = INACTIVE`.

### FR-AUTH-03 Current user profile

- The system shall provide `GET /api/v1/me`.
- The endpoint shall return the currently authenticated user's profile.
- The endpoint shall require a valid bearer token.
- The endpoint shall reject requests with missing, invalid, or expired tokens.

### FR-AUTH-04 Role-based authorization support

- The system shall support exactly three roles: `PASSENGER`, `DRIVER`, `ADMIN`.
- Protected endpoints shall check both token validity and current database user status.
- Protected endpoints shall reject users whose role does not match the endpoint requirement.

### FR-AUTH-05 Input normalization

- The system shall normalize phone numbers before uniqueness checks and login lookup.
- The system shall lowercase emails before uniqueness checks and login lookup.
- The system shall trim leading and trailing whitespace from all auth inputs.

### FR-AUTH-06 Logging

- The system shall log every login attempt with timestamp, identifier type if detectable, and outcome.
- The system shall log registration success and registration conflicts.

## 6. Business Rules

| Rule ID | Rule |
| --- | --- |
| BR-AUTH-01 | Only `PASSENGER` can self-register through `/api/v1/auth/register`. |
| BR-AUTH-02 | `DRIVER` and `ADMIN` accounts are not self-registered; they are created by admin workflow or system seeding outside this feature. |
| BR-AUTH-03 | `phone` must be unique across all users. |
| BR-AUTH-04 | `email` must be unique across all users. |
| BR-AUTH-05 | A user can log in only when `status = ACTIVE`. |
| BR-AUTH-06 | JWT must contain `userId` and `role`. |
| BR-AUTH-07 | All protected endpoints must verify current user status from the database, not only the token claims. |
| BR-AUTH-08 | The system must never expose whether a user exists when credentials are incorrect; return a generic invalid-credentials response. |
| BR-AUTH-09 | Passwords must be hashed using bcrypt or Argon2 before storage. |
| BR-AUTH-10 | Registration does not automatically create a booking, notification, or driver/admin privileges. |
| BR-AUTH-11 | Registration success does not automatically log the user in for MVP. |
| BR-AUTH-12 | No email verification, password reset, refresh token, or logout endpoint is included in MVP. |

## 7. State / Status Model

### 7.1 User status values

| Status | Meaning |
| --- | --- |
| `ACTIVE` | Account may log in and access endpoints permitted by role |
| `INACTIVE` | Account may not log in and may not access protected endpoints |

### 7.2 Valid transitions

| From | To | Trigger | Who can change |
| --- | --- | --- | --- |
| none | `ACTIVE` | Passenger registration | System via `/api/v1/auth/register` |
| `ACTIVE` | `INACTIVE` | User deactivation | `ADMIN` via separate admin workflow |
| `INACTIVE` | `ACTIVE` | User reactivation | `ADMIN` via separate admin workflow |

### 7.3 Invalid transitions

| Attempted transition | Result |
| --- | --- |
| none -> `ADMIN` through self-registration | Rejected with `400 VALIDATION_ERROR`; `role` is not accepted in the request schema |
| none -> `DRIVER` through self-registration | Rejected with `400 VALIDATION_ERROR`; `role` is not accepted in the request schema |
| `INACTIVE` -> logged in session through login | Rejected with `ACCOUNT_INACTIVE` |
| Any status change through login endpoint | Rejected; login does not mutate status |
| Any role change through auth endpoints | Rejected; auth endpoints do not mutate role |

### 7.4 Token state model

JWT is stateless and not stored in the database in MVP. Runtime token states are:

| Token state | Meaning | Handling |
| --- | --- | --- |
| Valid | Signature valid, not expired, user exists, user is active | Request proceeds |
| Expired | Token expiry reached | Reject with `401 TOKEN_EXPIRED` |
| Invalid | Signature invalid, malformed token, wrong scheme | Reject with `401 TOKEN_INVALID` |
| Revoked by status change | Token cryptographically valid but user status is now `INACTIVE` | Reject with `403 ACCOUNT_INACTIVE` |

## 8. Permissions / Authorization

| Action | `PASSENGER` | `DRIVER` | `ADMIN` | Notes |
| --- | --- | --- | --- | --- |
| Register via `/api/v1/auth/register` | Allowed | Not applicable | Not applicable | Endpoint always creates `PASSENGER` only |
| Login via `/api/v1/auth/login` | Allowed | Allowed | Allowed | Requires valid credentials and `ACTIVE` status |
| View own profile via `/api/v1/me` | Allowed | Allowed | Allowed | Requires valid bearer token |
| Access admin endpoints after login | Restricted | Restricted | Allowed | Enforced by role middleware |
| Access driver-only endpoints after login | Restricted | Allowed | Restricted unless endpoint explicitly also allows admin | Keep endpoint rules explicit per API |
| Create `DRIVER` or `ADMIN` through auth feature | Restricted | Restricted | Restricted | Out of scope for this feature |

## 9. Data Model Impact

### Tables involved

| Table | Usage |
| --- | --- |
| `users` | Primary authentication data source |

### Fields used from `users`

| Field | Purpose |
| --- | --- |
| `id` | Primary key and JWT subject reference |
| `full_name` | Display name returned in profile |
| `phone` | Unique passenger identifier and login option |
| `email` | Unique user identifier and login option |
| `password_hash` | Stored password hash |
| `role` | Authorization role: `PASSENGER`, `DRIVER`, `ADMIN` |
| `status` | Access control status: `ACTIVE`, `INACTIVE` |
| `created_at` | Registration timestamp |

### Relationships

- Existing relationship only: one `User` can receive many `Notification`
- Existing relationship only: one `User` can have many `Booking`
- Authentication does not introduce new tables or new relationships

### Constraints

| Constraint | Requirement |
| --- | --- |
| Unique | `users.phone` |
| Unique | `users.email` |
| Check | `role IN ('PASSENGER', 'DRIVER', 'ADMIN')` |
| Check | `status IN ('ACTIVE', 'INACTIVE')` |
| Not null | `full_name`, `phone`, `email`, `password_hash`, `role`, `status`, `created_at` |

### Schema changes

- No new tables are required
- No new relationships are required
- If not already defined, add database constraints only where needed to enforce the existing product spec

## 10. API Design

### 10.1 `POST /api/v1/auth/register`

**Description**

Register a new passenger account.

**Request JSON**

```json
{
  "fullName": "Nguyen Van A",
  "phone": "0912345678",
  "email": "vana@example.com",
  "password": "Pass@1234"
}
```

**Success response**

Status: `201 Created`

```json
{
  "data": {
    "user": {
      "id": 12,
      "fullName": "Nguyen Van A",
      "phone": "0912345678",
      "email": "vana@example.com",
      "role": "PASSENGER",
      "status": "ACTIVE",
      "createdAt": "2026-04-14T10:15:00+07:00"
    }
  },
  "message": "Registration successful"
}
```

**Error responses**

Status: `400 Bad Request`

```json
{
  "errorCode": "VALIDATION_ERROR",
  "message": "Phone must be a valid Vietnamese phone number"
}
```

Status: `409 Conflict`

```json
{
  "errorCode": "PHONE_ALREADY_EXISTS",
  "message": "Phone number is already registered"
}
```

Status: `409 Conflict`

```json
{
  "errorCode": "EMAIL_ALREADY_EXISTS",
  "message": "Email is already registered"
}
```

**Status codes**

- `201 Created`
- `400 Bad Request`
- `409 Conflict`
- `500 Internal Server Error`

**Standard error codes**

- `VALIDATION_ERROR`
- `PHONE_ALREADY_EXISTS`
- `EMAIL_ALREADY_EXISTS`
- `INTERNAL_SERVER_ERROR`

### 10.2 `POST /api/v1/auth/login`

**Description**

Authenticate an existing user by phone or email and return a JWT.

**Request JSON**

```json
{
  "identifier": "0912345678",
  "password": "Pass@1234"
}
```

`identifier` may also be an email such as `vana@example.com`.

**Success response**

Status: `200 OK`

```json
{
  "data": {
    "accessToken": "<jwt-token>",
    "tokenType": "Bearer",
    "expiresInSeconds": 86400,
    "user": {
      "id": 12,
      "fullName": "Nguyen Van A",
      "phone": "0912345678",
      "email": "vana@example.com",
      "role": "PASSENGER",
      "status": "ACTIVE",
      "createdAt": "2026-04-14T10:15:00+07:00"
    }
  },
  "message": "Login successful"
}
```

**Error responses**

Status: `400 Bad Request`

```json
{
  "errorCode": "VALIDATION_ERROR",
  "message": "Identifier is required"
}
```

Status: `401 Unauthorized`

```json
{
  "errorCode": "INVALID_CREDENTIALS",
  "message": "Invalid phone/email or password"
}
```

Status: `403 Forbidden`

```json
{
  "errorCode": "ACCOUNT_INACTIVE",
  "message": "Your account is inactive"
}
```

**Status codes**

- `200 OK`
- `400 Bad Request`
- `401 Unauthorized`
- `403 Forbidden`
- `500 Internal Server Error`

**Standard error codes**

- `VALIDATION_ERROR`
- `INVALID_CREDENTIALS`
- `ACCOUNT_INACTIVE`
- `INTERNAL_SERVER_ERROR`

### 10.3 `GET /api/v1/me`

**Description**

Return the currently authenticated user's profile.

**Headers**

```http
Authorization: Bearer <jwt-token>
```

**Success response**

Status: `200 OK`

```json
{
  "data": {
    "user": {
      "id": 12,
      "fullName": "Nguyen Van A",
      "phone": "0912345678",
      "email": "vana@example.com",
      "role": "PASSENGER",
      "status": "ACTIVE",
      "createdAt": "2026-04-14T10:15:00+07:00"
    }
  }
}
```

**Error responses**

Status: `401 Unauthorized`

```json
{
  "errorCode": "UNAUTHORIZED",
  "message": "Authorization token is required"
}
```

Status: `401 Unauthorized`

```json
{
  "errorCode": "TOKEN_INVALID",
  "message": "Token is invalid"
}
```

Status: `401 Unauthorized`

```json
{
  "errorCode": "TOKEN_EXPIRED",
  "message": "Token has expired"
}
```

Status: `403 Forbidden`

```json
{
  "errorCode": "ACCOUNT_INACTIVE",
  "message": "Your account is inactive"
}
```

**Status codes**

- `200 OK`
- `401 Unauthorized`
- `403 Forbidden`
- `500 Internal Server Error`

**Standard error codes**

- `UNAUTHORIZED`
- `TOKEN_INVALID`
- `TOKEN_EXPIRED`
- `ACCOUNT_INACTIVE`
- `INTERNAL_SERVER_ERROR`

## 11. Concurrency Handling

### 11.1 Relevant race conditions

| Scenario | Risk | Handling |
| --- | --- | --- |
| Two registration requests use the same phone at nearly the same time | Duplicate user accounts | Unique constraint on `users.phone`; catch database conflict and return `PHONE_ALREADY_EXISTS` |
| Two registration requests use the same email at nearly the same time | Duplicate user accounts | Unique constraint on `users.email`; catch database conflict and return `EMAIL_ALREADY_EXISTS` |
| User is deactivated while an existing valid token is still stored on the client | Token continues to work incorrectly | Every protected request must reload current user from DB and reject if `status != ACTIVE` |
| User role changes after token issuance | Old token role claim becomes stale | Protected endpoints must compare required role against current database role, not only token claim |

### 11.2 Transaction boundaries

- Registration:
  - Single insert into `users`
  - No explicit multi-statement transaction required
  - Atomicity guaranteed by the database write itself
- Login:
  - Read-only lookup plus hash verification
  - No transaction required
- `/me`:
  - Read-only lookup
  - No transaction required

### 11.3 Locking strategy

- Registration:
  - Do not use application-level row locks
  - Use database unique constraints as the final authority
- Login:
  - No lock required
- Protected endpoint authorization:
  - No lock required
  - Use latest committed user row to validate `status` and `role`

### 11.4 Database constraint enforcement

- `users.phone` unique index is mandatory
- `users.email` unique index is mandatory
- Application must map database unique-violation errors to API error codes
- Pre-check queries are for better UX only; they are not sufficient for correctness

## 12. Edge Cases & Error Handling

| Scenario | Expected behavior |
| --- | --- |
| `fullName` is empty or whitespace only | Reject with `400 VALIDATION_ERROR` |
| `fullName` shorter than 2 characters after trim | Reject with `400 VALIDATION_ERROR` |
| Invalid phone format | Reject with `400 VALIDATION_ERROR` |
| Invalid email format | Reject with `400 VALIDATION_ERROR` |
| Password shorter than 8 characters | Reject with `400 VALIDATION_ERROR` |
| Password has no letter or no number | Reject with `400 VALIDATION_ERROR` |
| Phone already exists | Reject with `409 PHONE_ALREADY_EXISTS` |
| Email already exists | Reject with `409 EMAIL_ALREADY_EXISTS` |
| Login identifier is empty | Reject with `400 VALIDATION_ERROR` |
| Password is empty on login | Reject with `400 VALIDATION_ERROR` |
| Login identifier does not match any user | Reject with `401 INVALID_CREDENTIALS` |
| Password is wrong | Reject with `401 INVALID_CREDENTIALS` |
| Account exists but is inactive | Reject with `403 ACCOUNT_INACTIVE` |
| `Authorization` header missing on `/me` | Reject with `401 UNAUTHORIZED` |
| `Authorization` header is not bearer format | Reject with `401 TOKEN_INVALID` |
| JWT signature is invalid | Reject with `401 TOKEN_INVALID` |
| JWT is expired | Reject with `401 TOKEN_EXPIRED` |
| Token user id no longer exists | Reject with `401 TOKEN_INVALID` |
| Token is valid but account status is now inactive | Reject with `403 ACCOUNT_INACTIVE` |
| Client tries to submit `role` in register payload | Reject with `400 VALIDATION_ERROR`; self-registration request schema does not allow `role` |

## 13. UI/UX Requirements

### Screens involved

- `Login`
- `Register`
- App bootstrap/auth guard for protected pages

### Components

| Screen | Components |
| --- | --- |
| Register | Form, input fields, password visibility toggle, submit button, inline validation messages, success banner, link to login |
| Login | Form, identifier input, password input, password visibility toggle, submit button, error banner, link to register |
| Protected route guard | Full-page loading state, redirect handler, unauthorized message |

### Required UI states

| State | Requirement |
| --- | --- |
| Loading | Disable submit button and show spinner during register/login request |
| Empty | Initial form render shows placeholders and no errors |
| Validation error | Show field-level message below the relevant input |
| Server error | Show top-level error banner with API `message` |
| Success | Show success feedback after registration; redirect to login |
| Auth bootstrap loading | Show page-level spinner while `/api/v1/me` is loading |
| Session expired | Clear local auth data and redirect to login with a message |

### UX rules

- Password input must support show/hide toggle
- Do not expose whether a login identifier exists when credentials are invalid
- Keep register and login forms usable on mobile-width screens
- Protected routes must not flash restricted content before authorization completes

## 14. Non-Functional Requirements

### Performance

- Registration API should respond within 2 seconds under normal demo load
- Login API should respond within 2 seconds under normal demo load
- `/api/v1/me` should respond within 1 second under normal demo load
- These targets are consistent with the product spec expectation of a responsive booking flow

### Security

- Passwords must be hashed with bcrypt or Argon2
- JWT must be signed with a server-side secret
- JWT must include expiry; MVP default is `86400` seconds
- Protected endpoints must verify both token validity and current database user status
- No response may expose `password_hash`
- All auth input must be validated server-side even if client validation exists

### Reliability

- Duplicate registration must be prevented even under concurrent requests
- Unique-constraint violations must be translated to deterministic API errors
- Auth middleware must reject inactive users even if their JWT was issued earlier
- The system must log login attempts for debugging and audit support

## 15. Acceptance Criteria

- [ ] `POST /api/v1/auth/register` creates a new user with `role = PASSENGER`
- [ ] A successful registration stores a hashed password in `users.password_hash`
- [ ] A successful registration returns `201 Created`
- [ ] A successful registration response does not include `password_hash`
- [ ] Registering with an existing phone returns `409 PHONE_ALREADY_EXISTS`
- [ ] Registering with an existing email returns `409 EMAIL_ALREADY_EXISTS`
- [ ] Registering with invalid phone format returns `400 VALIDATION_ERROR`
- [ ] Registering with invalid email format returns `400 VALIDATION_ERROR`
- [ ] Registering with password shorter than 8 characters returns `400 VALIDATION_ERROR`
- [ ] Registering with a password that lacks a letter or number returns `400 VALIDATION_ERROR`
- [ ] Self-registration cannot create `DRIVER` or `ADMIN`
- [ ] `POST /api/v1/auth/login` accepts either phone or email in `identifier`
- [ ] Valid credentials return `200 OK` and a JWT token
- [ ] Login response includes the authenticated user's `id`, `fullName`, `phone`, `email`, `role`, `status`, and `createdAt`
- [ ] Invalid credentials return `401 INVALID_CREDENTIALS`
- [ ] Inactive users cannot log in and receive `403 ACCOUNT_INACTIVE`
- [ ] `GET /api/v1/me` returns the authenticated user's profile when the bearer token is valid
- [ ] Missing token on `/api/v1/me` returns `401 UNAUTHORIZED`
- [ ] Invalid token on `/api/v1/me` returns `401 TOKEN_INVALID`
- [ ] Expired token on `/api/v1/me` returns `401 TOKEN_EXPIRED`
- [ ] A token issued before a user is deactivated stops working on protected endpoints
- [ ] Protected endpoints reject users whose current database role does not match the required role
- [ ] Concurrent registration requests with the same phone do not create duplicate users
- [ ] Concurrent registration requests with the same email do not create duplicate users
- [ ] All API responses follow the required success or error envelope

## 16. Out of Scope

- Password reset
- Forgot password email flow
- Email verification
- OTP login
- Social login
- Refresh tokens
- Logout endpoint with server-side token revocation
- Multi-factor authentication
- Self-service profile editing
- Admin user creation endpoint details
- Driver account creation endpoint details

## 17. Test Scenarios (Recommended)

### Success cases

1. Register a new passenger with valid full name, phone, email, and password.
2. Log in using the registered phone and correct password.
3. Log in using the registered email and correct password.
4. Call `/api/v1/me` with a valid token and verify returned profile data.
5. Log in as a seeded `ADMIN` account and verify role in response.
6. Log in as a seeded `DRIVER` account and verify role in response.

### Failure cases

1. Attempt registration with duplicate phone.
2. Attempt registration with duplicate email.
3. Attempt registration with invalid phone format.
4. Attempt registration with invalid email format.
5. Attempt registration with weak password.
6. Attempt login with wrong password.
7. Attempt login with unknown email.
8. Attempt login with unknown phone.
9. Attempt login with inactive account.
10. Call `/api/v1/me` without token.
11. Call `/api/v1/me` with malformed bearer token.
12. Call `/api/v1/me` with expired token.

### Edge cases

1. Send two registration requests at the same time with the same phone and verify only one succeeds.
2. Send two registration requests at the same time with the same email and verify only one succeeds.
3. Register with phone in `+84` format, then log in with `0` format and verify login succeeds after normalization.
4. Register with uppercase email, then log in with lowercase email and verify login succeeds.
5. Issue a valid token, deactivate the user in the database, then verify `/api/v1/me` is rejected.
