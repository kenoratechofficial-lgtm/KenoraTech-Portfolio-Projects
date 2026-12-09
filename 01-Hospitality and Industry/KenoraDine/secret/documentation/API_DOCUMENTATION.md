# KenoraDine API

Base URL: `http://localhost:5101/api/v1`.

## `GET /health`
Returns `{ "status": "ok", "service": "KenoraDine API", "version": "1.0.0" }`.

## `POST /reservations`
JSON body: `{ "name": "Alex Morgan", "email": "alex@example.com", "date": "2026-12-10", "guests": 2, "notes": "optional" }`. `name` 2–100 chars, valid email, date today or later, guests integer 1–8, notes up to 500 chars. Success: HTTP 201 with reservation id, status and date. Invalid input: HTTP 400 with validation details. Requests are rate limited. No reservation listing or admin endpoints are exposed.
