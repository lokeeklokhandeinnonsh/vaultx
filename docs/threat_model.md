# Threat Model

## 1. Scope
This document covers the threat model for VaultX, evaluating potential attack vectors and mitigating controls.

## 2. Threat Actors
- **External Attackers:** Attempting to breach the server, database, or network.
- **Malicious Insiders:** Server administrators or developers with access to the production environment.
- **Compromised User Devices:** Malware or physical access to an authenticated user's device.

## 3. Threat Scenarios & Mitigations

### 3.1 Server Breach (Database Exfiltration)
- **Threat:** An attacker gains full access to the Supabase database.
- **Mitigation:** Zero-Knowledge Architecture. All vaults, notes, and files are encrypted client-side using AES-256-GCM. The attacker only obtains ciphertext. Master passwords are never sent to the server.

### 3.2 Brute Force & Credential Stuffing
- **Threat:** Attacker tries thousands of passwords against a user account.
- **Mitigation:** Strict rate-limiting, mandatory MFA for enterprise accounts, and Argon2id key derivation which makes brute-forcing computationally expensive.

### 3.3 Cross-Site Scripting (XSS)
- **Threat:** Attacker injects malicious scripts to steal the Master Key from memory.
- **Mitigation:** Strict Content Security Policy (CSP), React's native escaping, no use of `eval()` or `dangerouslySetInnerHTML`.

### 3.4 Phishing
- **Threat:** User is tricked into entering their Master Password on a fake site.
- **Mitigation:** Support for WebAuthn (Passkeys/Hardware Security Keys) which are resistant to phishing since the domain origin is bound to the credential.

### 3.5 Supply Chain Attack
- **Threat:** Malicious code injected into an NPM dependency.
- **Mitigation:** Strict dependency locking (`package-lock.json`), automated vulnerability scanning (GitHub Dependabot / Snyk), and minimal use of third-party libraries for cryptography (relying on native Web Crypto API).
