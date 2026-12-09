# KenoraProductLaunch development

Client entry: client/src/main.tsx. Project-specific content and theme data: client/src/project.ts. Interactive page: client/src/App.tsx; responsive styles: client/src/style.css. The browser manages sample records and form feedback, then posts to the project resource API.

API routes are in server/src/routes/records.ts, request limits in server/src/app.ts, and persistence schema in server/src/models/Record.ts. Run npm run typecheck or npm run build in each package after dependencies are installed.
