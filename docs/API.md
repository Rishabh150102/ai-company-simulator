# API Documentation

## Table of Contents
1. [Authentication](#authentication)
2. [Endpoints](#endpoints)
   - [Create Company](#post-companies)
   - [Get My Company](#get-companiesme)
   - [Make Transaction](#post-companiesmetransaction)
   - [Get Leaderboard](#get-leaderboard)

## Authentication

The API uses **JWT (JSON Web Tokens)** provided by Supabase.
Clients must include the token in the `Authorization` header of their HTTP requests.

### Headers

```http
Authorization: Bearer <your_supabase_jwt_token>
Content-Type: application/json
```

### Validation

- The backend extracts the token via FastAPI's `HTTPBearer`.
- The token is verified using the `ES256` asymmetric signature against Supabase's public JWKS (`/.well-known/jwks.json`).
- If valid, the `sub` claim (the user's UUID) is extracted and injected into the router.

### Status Codes

- `200 OK`: Request succeeded.
- `401 Unauthorized`: Missing or invalid JWT.
- `400 Bad Request`: Invalid input or business logic failure (e.g., insufficient funds).
- `404 Not Found`: Resource (e.g., company) does not exist.

---

## Endpoints

### `POST /companies`

Creates a new company for the authenticated user.

- **Method**: `POST`
- **Authentication Required**: Yes

#### Request Body

```json
{
  "company_name": "NeuralDynamics"
}
```

#### Response Body (200 OK)

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "user_id": "987fcdeb-51a2-43d7-9012-345678901234",
  "company_name": "NeuralDynamics",
  "cash": 1000.0,
  "interns": 0,
  "juniors": 0,
  "seniors": 0,
  "upgrade_level": 1,
  "company_value": 1000.0,
  "last_updated": "2026-07-09T17:00:00Z"
}
```

#### Error Responses

- `400 Bad Request`: "Company already exists for this user."

---

### `GET /companies/me`

Retrieves the authenticated user's company state. This endpoint triggers the **lazy evaluation** engine, updating the user's cash based on offline time before returning the response.

- **Method**: `GET`
- **Authentication Required**: Yes

#### Request Body
*None*

#### Response Body (200 OK)

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "company_name": "NeuralDynamics",
  "cash": 1250.75,
  "interns": 2,
  "juniors": 0,
  "seniors": 0,
  "upgrade_level": 1,
  "company_value": 1450.75,
  "last_updated": "2026-07-09T17:05:00Z"
}
```

#### Error Responses

- `404 Not Found`: "Company not found" (User needs to create a company first).

---

### `POST /companies/me/transaction`

Executes a purchase (e.g., hiring an employee or upgrading the cluster). The server automatically validates the cost, deducts cash, and logs the transaction.

- **Method**: `POST`
- **Authentication Required**: Yes

#### Request Body

```json
{
  "action_type": "hire_intern"
}
```

*Valid `action_type` values: `hire_intern`, `hire_junior`, `hire_senior`, `buy_upgrade`.*

#### Response Body (200 OK)

```json
{
  "id": "888e4567-e89b-12d3-a456-426614174888",
  "company_id": "123e4567-e89b-12d3-a456-426614174000",
  "action_type": "hire_intern",
  "amount": -100.0,
  "created_at": "2026-07-09T17:10:00Z"
}
```

#### Error Responses

- `400 Bad Request`: "Insufficient funds"
- `400 Bad Request`: "Invalid action type"

---

### `GET /leaderboard`

Retrieves the top 50 companies on the platform sorted by `company_value`.

- **Method**: `GET`
- **Authentication Required**: No (Public endpoint)

#### Request Body
*None*

#### Response Body (200 OK)

```json
[
  {
    "rank": 1,
    "company_name": "OpenAI_Rival",
    "company_value": 5000000.0,
    "upgrade_level": 10
  },
  {
    "rank": 2,
    "company_name": "NeuralDynamics",
    "company_value": 1450.75,
    "upgrade_level": 1
  }
]
```
