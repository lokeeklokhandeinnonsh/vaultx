# Database Design Document

## 1. Overview
The database uses PostgreSQL via Supabase. All primary keys are UUIDs. Soft deletes are used. Row Level Security (RLS) is strictly enforced to ensure users only access their own encrypted data.

## 2. Core Schema

### `users`
- `id` (UUID, PK) - Maps to auth.users.id
- `email` (String, Unique)
- `public_key` (Text) - Ed25519 Public Key for signatures
- `key_exchange_public` (Text) - X25519 Public Key for sharing
- `salt` (Text) - User-specific salt for Argon2id
- `created_at`, `updated_at` (Timestamps)

### `vaults`
- `id` (UUID, PK)
- `user_id` (UUID, FK -> users)
- `name` (Text, Encrypted blob)
- `created_at`, `updated_at`

### `vault_items`
- `id` (UUID, PK)
- `vault_id` (UUID, FK -> vaults)
- `type` (Enum: LOGIN, NOTE, CARD, IDENTITY)
- `payload` (Text, Encrypted blob - AES-256-GCM)
- `deleted_at` (Timestamp, Soft Delete)
- `created_at`, `updated_at`

### `devices`
- `id` (UUID, PK)
- `user_id` (UUID, FK -> users)
- `device_fingerprint` (Text Hash)
- `is_trusted` (Boolean)
- `last_active_at` (Timestamp)

### `audit_logs`
- `id` (UUID, PK)
- `user_id` (UUID, FK -> users)
- `action` (String)
- `ip_address` (String)
- `user_agent` (String)
- `created_at` (Timestamp)

## 3. Row Level Security (RLS)
- Every table has RLS enabled.
- Policy for `vault_items`: `(auth.uid() = user_id)` (or joined via `vaults`).
- Service Roles override RLS only for system-level migrations and background processing.
