# Security Architecture Document

## 1. Zero-Knowledge Principle
VaultX operates on a strict zero-knowledge architecture. The server never has access to:
- Master Passwords
- Plaintext Vault Data
- Encryption Keys
- Unencrypted Files or Notes

## 2. Authentication Security
- **Primary Authentication:** Supabase Auth with secure session management.
- **MFA / 2FA:** Mandatory for enterprise roles. Supports TOTP (Authenticator Apps) and WebAuthn (Passkeys / YubiKey).
- **Recovery Codes:** Encrypted offline recovery codes provided during registration.

## 3. Communication Security
- **Transport Layer Security:** All data in transit is encrypted via TLS 1.3.
- **HSTS:** HTTP Strict Transport Security enabled across all domains.
- **Secure Headers:** Strict CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and Permissions-Policy.

## 4. Application Security
- **XSS Protection:** React/Next.js native escaping, strict CSP, no `dangerouslySetInnerHTML` usage.
- **CSRF Protection:** Anti-CSRF tokens, SameSite=Strict cookies.
- **Injection Protection:** All database queries parameterized via Supabase/ORM. No raw SQL.
- **Rate Limiting:** Brute force and credential stuffing protection via Redis/Vercel KV rate limiters.

## 5. Audit & Compliance
- **Immutable Logs:** All security-sensitive actions (logins, failed attempts, role changes, sharing) are logged to an append-only audit table.
- **GDPR & SOC2:** Architecture supports data portability, right to be forgotten, and strict access controls.

## 6. Device & Session Trust
- **Session Rotation:** Automatic token rotation and short-lived access tokens.
- **Device Tracking:** Fingerprinting and tracking of trusted vs. untrusted devices. Alerts on new logins.
