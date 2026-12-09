# KenoraAcademy API

Base URL: http://localhost:5104/api/v1.

- GET /health — returns service status.
- GET /academy — lists up to 100 newest fictional/demo records.
- POST /academy — JSON {title, description, status?}; title 2–120 chars, description 5–1000 chars, status up to 40 chars. Success returns HTTP 201 with the created record summary. Invalid data returns HTTP 400. All routes are rate limited.
