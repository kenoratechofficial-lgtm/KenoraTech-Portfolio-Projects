# KenoraDine deployment

1. Provision MongoDB and restrict network access to the API service.
2. Deploy the Express server on a Node 20+ host. Configure `NODE_ENV=production`, `PORT`, `MONGODB_URI`, and `CLIENT_URL` using the host's secret manager.
3. In `client`, set `VITE_API_URL` to the public API base URL, run `npm run build`, and publish `dist/` to a static host with SPA fallback.
4. Configure HTTPS, custom domain and monitoring. Test health and reservation submission against the deployed database.

The sample API currently has no staff authentication or admin surface. Do not expose reservation records publicly. The checkout interface is a demonstration only and does not take payment.
