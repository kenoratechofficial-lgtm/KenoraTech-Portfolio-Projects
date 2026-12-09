# KenoraProductLaunch troubleshooting

- API unavailable: verify both processes, VITE_API_URL, API port and CORS CLIENT_URL. Restart Vite after env changes.
- Database startup fails: check MONGODB_URI, MongoDB availability and network allowlist.
- Request returns 400: title needs 2–120 characters; description needs 5–1000 characters.
- Images not loading: visuals are CSS-generated and do not depend on third-party image hosting.
- Port busy: choose another server PORT and update client API URL.
