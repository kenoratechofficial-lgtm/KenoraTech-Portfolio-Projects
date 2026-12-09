# KenoraDine security notes

The API uses Helmet, an explicit CORS origin, JSON body size limit, rate limiting, Zod validation and Mongoose schema constraints. Keep `.env` files untracked and use a managed secret store in deployment. Use TLS and least-privilege MongoDB users.

Reservation endpoints are public and rate limited, but there is no CAPTCHA, email verification, staff authentication, retention workflow or admin authorization. Add these before collecting real customer data. Avoid logging request bodies or exposing reservation records. Payment is not connected and no card data should be collected.
