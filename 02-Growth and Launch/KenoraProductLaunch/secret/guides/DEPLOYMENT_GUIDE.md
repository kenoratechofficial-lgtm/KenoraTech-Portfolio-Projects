# KenoraProductLaunch deployment

Deploy MongoDB with network access restricted to the API. Deploy server on Node 20+, setting NODE_ENV=production, PORT, MONGODB_URI and CLIENT_URL through a secret manager. Set client VITE_API_URL to the HTTPS API origin, run npm run build in client, and publish dist/ with SPA fallback. Enable TLS, monitoring, backups and CORS for only the production website.

No admin auth or external integrations are included. Review retention and access controls before using real customer records.
