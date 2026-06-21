# Backup & Recovery Plan

## 1. Database Backups
- **Continuous Backups:** Supabase Point-in-Time Recovery (PITR) is enabled, allowing restoration to any second within the last 7 days.
- **Daily Logical Backups:** Full database dumps (using `pg_dump`) executed daily and stored in separate, geographically isolated cloud storage (e.g., AWS S3 with Object Lock enabled to prevent ransomware deletion).

## 2. Server Configuration Backups
- Infrastructure-as-Code (IaC) via Terraform/Pulumi, stored in a secure GitHub repository.
- Environment variables are securely stored and versioned in a secrets manager (e.g., Vercel Environment Variables, AWS Secrets Manager).

## 3. Disaster Recovery Protocol

### Objective: Restore service within 4 hours (RTO) with less than 5 minutes of data loss (RPO).

### Steps:
1. **Declare Disaster:** Incident Commander authorizes DR protocol.
2. **Database Failover:** If the primary region is down, spin up the database in the secondary region using the latest PITR snapshot or logical backup.
3. **Application Redeployment:** Re-trigger Vercel/GitHub Actions pipeline targeting the new database endpoint.
4. **DNS Update:** Point the primary domain to the new deployment if necessary.
5. **Validation:** Run automated E2E and integrity tests before opening traffic.

## 4. User Account Recovery
- **Recovery Codes:** Users are provided offline recovery codes to regain access if they lose their MFA device.
- **Lost Master Password:** Due to zero-knowledge architecture, if a user loses their master password and has no recovery key, their data is unrecoverable. No backdoor exists.
