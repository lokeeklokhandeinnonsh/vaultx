# API Documentation

## 1. Overview
VaultX backend uses Next.js Route Handlers and Server Actions. All responses are JSON. All requests must include an authorization token in the `Authorization: Bearer <token>` header except for public endpoints.

## 2. Authentication APIs

### `POST /api/v1/auth/register`
Registers a new user and stores their salt, public keys, and SRP verifier.

### `POST /api/v1/auth/login`
Initiates the login process, returning the user's salt and SRP parameters.

### `POST /api/v1/auth/passkey`
WebAuthn (Passkey) challenge and verification endpoint.

## 3. Vault APIs

### `GET /api/v1/vault/items`
Retrieves all vault items for the authenticated user.
**Response:** Array of `{ id, type, payload (encrypted), updated_at }`.

### `POST /api/v1/vault/items`
Creates a new vault item.
**Payload:** `{ type, payload (encrypted) }`.

### `PUT /api/v1/vault/items/:id`
Updates an existing vault item.

### `DELETE /api/v1/vault/items/:id`
Soft-deletes a vault item.

## 4. Security & Audit APIs

### `GET /api/v1/audit/events`
Retrieves the user's security event logs (e.g., successful/failed logins, device approvals).

## 5. Rate Limiting & Protections
- All endpoints are subject to strict rate limits (e.g., 10 req/min for auth endpoints, 100 req/min for vault endpoints).
- Requests exceeding the limit return HTTP 429 Too Many Requests.
