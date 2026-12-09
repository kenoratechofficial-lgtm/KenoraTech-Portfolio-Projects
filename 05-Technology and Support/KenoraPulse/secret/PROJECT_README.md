# KenoraPulse

KenoraPulse is a service monitoring portfolio demonstration built for KenoraTech. A calm, clear view of availability and recent operational signals.

## Technology
React 19, TypeScript and Vite client; Express, TypeScript, Zod and Mongoose API; MongoDB persistence.

## Features
- Industry-specific monitors experience and responsive interface.
- Search and filter the included fictional sample records.
- Submit monitor checks through the form; submissions are saved through the API; with MongoDB configured they persist in the database, and without it the API keeps an in-memory demo session.
- Accessible form labels, responsive navigation, status feedback and empty search state.

## Start
See guides/SETUP_GUIDE.md. Client URL: http://localhost:5193. API: http://localhost:5121/api/v1.

## Demo boundaries
Sample data is fictional and bundled in the browser. The server provides generic validated record creation and listing for this project's monitor checks. Authentication, role-based admin, external integrations and production operations are not configured. See notes/PROJECT_STATUS.md.
