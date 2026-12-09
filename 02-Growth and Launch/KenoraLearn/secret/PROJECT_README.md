# KenoraLearn

KenoraLearn is a online learning portfolio demonstration built for KenoraTech. Small, focused lessons help you build skills that stick.

## Technology
React 19, TypeScript and Vite client; Express, TypeScript, Zod and Mongoose API; MongoDB persistence.

## Features
- Industry-specific learning paths experience and responsive interface.
- Search and filter the included fictional sample records.
- Submit lesson progress through the form; submissions are saved through the API; with MongoDB configured they persist in the database, and without it the API keeps an in-memory demo session.
- Accessible form labels, responsive navigation, status feedback and empty search state.

## Start
See guides/SETUP_GUIDE.md. Client URL: http://localhost:5179. API: http://localhost:5107/api/v1.

## Demo boundaries
Sample data is fictional and bundled in the browser. The server provides generic validated record creation and listing for this project's lesson progress. Authentication, role-based admin, external integrations and production operations are not configured. See notes/PROJECT_STATUS.md.
