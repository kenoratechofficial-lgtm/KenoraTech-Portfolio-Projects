# KenoraProductLaunch

KenoraProductLaunch is a product marketing portfolio demonstration built for KenoraTech. A clear product story, a waitlist that grows, and a launch plan you can trust.

## Technology
React 19, TypeScript and Vite client; Express, TypeScript, Zod and Mongoose API; MongoDB persistence.

## Features
- Industry-specific launch toolkit experience and responsive interface.
- Search and filter the included fictional sample records.
- Submit waitlist signups through the form; submissions are saved through the API; with MongoDB configured they persist in the database, and without it the API keeps an in-memory demo session.
- Accessible form labels, responsive navigation, status feedback and empty search state.

## Start
See guides/SETUP_GUIDE.md. Client URL: http://localhost:5180. API: http://localhost:5108/api/v1.

## Demo boundaries
Sample data is fictional and bundled in the browser. The server provides generic validated record creation and listing for this project's waitlist signups. Authentication, role-based admin, external integrations and production operations are not configured. See notes/PROJECT_STATUS.md.
