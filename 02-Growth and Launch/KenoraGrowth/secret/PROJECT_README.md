# KenoraGrowth

KenoraGrowth is a marketing portfolio demonstration built for KenoraTech. Plan, test and learn with a clearer view of your customer journey.

## Technology
React 19, TypeScript and Vite client; Express, TypeScript, Zod and Mongoose API; MongoDB persistence.

## Features
- Industry-specific growth services experience and responsive interface.
- Search and filter the included fictional sample records.
- Submit growth consultations through the form; submissions are saved through the API; with MongoDB configured they persist in the database, and without it the API keeps an in-memory demo session.
- Accessible form labels, responsive navigation, status feedback and empty search state.

## Start
See guides/SETUP_GUIDE.md. Client URL: http://localhost:5182. API: http://localhost:5110/api/v1.

## Demo boundaries
Sample data is fictional and bundled in the browser. The server provides generic validated record creation and listing for this project's growth consultations. Authentication, role-based admin, external integrations and production operations are not configured. See notes/PROJECT_STATUS.md.
