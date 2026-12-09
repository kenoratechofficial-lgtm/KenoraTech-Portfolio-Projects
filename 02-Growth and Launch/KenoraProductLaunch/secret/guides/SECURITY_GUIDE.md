# KenoraProductLaunch security

API baseline includes Helmet, explicit CORS origin, JSON payload limit, rate limiting, Zod validation and Mongoose schema limits. Keep .env files out of version control and store deployment values in a managed secret store. Use TLS, least-privilege database credentials and encrypted backups.

No login, staff roles, CAPTCHA, audit log or data retention process is implemented. The demo form says not to enter sensitive or payment data. Add access controls and privacy review before production use.
