# ScholarSpace AI — Authentication API contract (frontend expectations)

The frontend authentication pages are implemented and ready to connect. The FastAPI
authentication endpoints are **not implemented yet**, so the forms call the endpoints
below and surface real server/network errors. No successful login or password reset is
simulated by the frontend.

## Base URL

The frontend reads `VITE_API_URL` from `frontend/.env`. The default in
`frontend/src/services/authApi.js` is:

```text
http://localhost:8000/api/v1
```

All endpoint paths below are appended to that base URL. Requests and responses use
`application/json`.

## Required endpoints

### 1. Student signup

```http
POST /auth/student/signup
```

Request body:

```json
{
  "name": "Student Name",
  "email": "student@example.com",
  "password": "plaintext-password-from-form"
}
```

Expected success: `2xx`

```json
{
  "message": "Student account created successfully.",
  "user": {
    "id": 1,
    "name": "Student Name",
    "email": "student@example.com",
    "role": "STUDENT"
  }
}
```

### 2. Student login

```http
POST /auth/student/login
```

Request body:

```json
{
  "email": "student@example.com",
  "password": "plaintext-password-from-form"
}
```

Expected success: `2xx`

```json
{
  "message": "Signed in successfully.",
  "access_token": "jwt-or-session-token",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "name": "Student Name",
    "email": "student@example.com",
    "role": "STUDENT"
  }
}
```

### 3. Admin signup

```http
POST /auth/admin/signup
```

Request body:

```json
{
  "name": "Administrator Name",
  "email": "admin@scholarspace.ai",
  "username": "admin.ktu",
  "password": "plaintext-password-from-form"
}
```

Expected success: `2xx`

```json
{
  "message": "Admin account created successfully.",
  "user": {
    "id": 2,
    "name": "Administrator Name",
    "email": "admin@scholarspace.ai",
    "username": "admin.ktu",
    "role": "ADMIN"
  }
}
```

Because admin accounts are privileged, the backend must authorise who may register.
The frontend does not provide a hardcoded access code or secret.

### 4. Admin login

```http
POST /auth/admin/login
```

Request body:

```json
{
  "identifier": "admin@scholarspace.ai",
  "password": "plaintext-password-from-form"
}
```

`identifier` is the value typed into the **Admin email or username** field. The backend
may resolve it as either an email address or a username. Expected success: `2xx`

```json
{
  "message": "Admin sign in successful.",
  "access_token": "jwt-or-session-token",
  "token_type": "bearer",
  "user": {
    "id": 2,
    "name": "Administrator",
    "email": "admin@scholarspace.ai",
    "role": "ADMIN"
  }
}
```

### 5. Forgot password

```http
POST /auth/forgot-password
```

Request body:

```json
{
  "email": "student@example.com"
}
```

Expected success: `2xx`

```json
{
  "message": "If an account exists for this email, a password reset link has been sent."
}
```

The reset link should point to `/student/reset-password?token=<reset-token>`.

### 6. Reset password

```http
POST /auth/reset-password
```

Request body:

```json
{
  "token": "reset-token-from-email-link",
  "password": "new-plaintext-password-from-form"
}
```

Expected success: `2xx`

```json
{
  "message": "Your password has been reset successfully."
}
```

The frontend reads the token from either `?token=` or `?reset_token=` in the URL and
omits the `token` field only when neither is present. It only shows a success message
after the backend returns `2xx`.

## Error format

FastAPI's standard error body is supported:

```json
{
  "detail": "Invalid email or password."
}
```

Arrays of Pydantic validation errors are also displayed field-by-field, for example:

```json
{
  "detail": [
    { "loc": ["body", "email"], "msg": "value is not a valid email address" }
  ]
}
```

A `message` string is used as a fallback. For `404`/`405`, the frontend shows a
"authentication service is not available yet" message until the endpoints exist.

## Client-side password rules

Both password fields must contain at least:

- 8 characters
- one uppercase letter
- one lowercase letter
- one number
- one special character

Confirm password must exactly match the password. Passwords are never displayed, logged
or included in error messages.

## Still pending from the backend team

- Implement the six endpoints above and enable CORS for the frontend origin.
- Enforce server-side authorisation for admin signup; the frontend form is not an
  access-control mechanism.
- Return `2xx` only after the account, token or reset request has actually been processed.
- Enforce the same password policy server-side.
- Invalidate/expire reset tokens after use.
- Decide the final authentication response format and whether tokens are stored in
  `localStorage`, a cookie or in memory. The frontend currently does not persist tokens;
  protected routes and dashboards are outside this frontend authentication task.
