# KenoraDine troubleshooting

- **Client cannot reach API:** verify `VITE_API_URL`, server port, server process, and that `CLIENT_URL` permits the browser origin; restart Vite after env changes.
- **API exits on startup:** check `MONGODB_URI`, database availability and network allowlist. A blank URI is tolerated in development but persistence will not work.
- **Reservation returns 400:** name must have 2–100 characters, email must be valid, date must be today or later, and party size must be 1–8.
- **Images are missing:** current sample photography is loaded from Unsplash and requires network access; replace URLs with licensed local assets for offline or production use.
- **Port in use:** set another `PORT` for server; update `VITE_API_URL` to match.
