# KenoraTradeCatalog

KenoraTradeCatalog is a b2b trade catalog portfolio demonstration built for KenoraTech. Browse trade-ready products and send a quote request to our team.

## Technology
React 19, TypeScript and Vite client; Express, TypeScript, Zod and Mongoose API; MongoDB persistence.

## Features
- Industry-specific trade essentials experience and responsive interface.
- Search and filter the included fictional sample records.
- Submit quote requests through the form; submissions are saved through the API; with MongoDB configured they persist in the database, and without it the API keeps an in-memory demo session.
- Accessible form labels, responsive navigation, status feedback and empty search state.

## Start
See guides/SETUP_GUIDE.md. Client URL: http://localhost:5185. API: http://localhost:5113/api/v1.

## Demo boundaries
Sample data is fictional and bundled in the browser. The server provides generic validated record creation and listing for this project's quote requests. Authentication, role-based admin, external integrations and production operations are not configured. See notes/PROJECT_STATUS.md.
