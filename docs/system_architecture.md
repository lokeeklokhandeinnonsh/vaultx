# System Architecture Document

## 1. Introduction
VaultX is an Enterprise Zero-Knowledge Password Manager. This document outlines the high-level system architecture, components, and their interactions, designed to meet OWASP ASVS Level 3 and SOC2 readiness.

## 2. Architecture Overview
VaultX follows a modern serverless, edge-ready architecture utilizing Next.js, Supabase, and a Zero-Knowledge encryption model.

### 2.1 Components
- **Frontend App:** Next.js 15 App Router application hosted on Vercel.
- **Backend Services:** Next.js Server Actions and Route Handlers for API endpoints.
- **Database & Auth:** Supabase (PostgreSQL) handling Identity, Row Level Security (RLS), and blob storage.
- **Cryptography Engine:** Client-side Web Crypto API implementation for all encryption/decryption operations.

### 2.2 Data Flow
1. **Authentication:** User authenticates via Supabase Auth (SRP, Passkey, or Magic Link).
2. **Key Derivation:** Master Key is derived locally from the Master Password using Argon2id.
3. **Data Retrieval:** Encrypted vault data is fetched from Supabase.
4. **Decryption:** Data is decrypted locally using the derived Vault Key (AES-256-GCM).
5. **Data Modification:** Changes are encrypted locally before being sent to the backend. The backend only ever receives ciphertext.

## 3. Infrastructure & Deployment
- **Hosting:** Vercel for the Next.js application.
- **Database:** Supabase Cloud / Self-Hosted PostgreSQL.
- **CI/CD:** GitHub Actions for automated testing, security scanning, and deployment.
- **Monitoring:** Sentry for error tracking, OpenTelemetry for performance tracing (all logs stripped of PII and sensitive data).

## 4. Enterprise Capabilities
- **Scalability:** Serverless edge functions scale infinitely.
- **Offline Mode:** IndexedDB and Service Workers enable an offline-first experience.
- **RBAC:** Enterprise team roles (Owner, Admin, Manager, User) managed via PostgreSQL RLS.
