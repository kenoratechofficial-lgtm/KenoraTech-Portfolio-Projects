# KenoraDine development

The client entry is `client/src/main.tsx`; the single-page restaurant experience and its local basket/menu behavior are in `client/src/App.tsx`, with responsive styles in `client/src/styles/main.css`. Keep restaurant content typed as `Dish` while extracting it into an API if a content editor is added.

The API is assembled in `server/src/app.ts`. Reservation input is Zod validated at the route boundary and stored by the Mongoose model. Use `server/src/routes` for new routes and keep database access behind route/controller modules. No admin or authentication routes exist yet.

Use `npm run typecheck` in the client or server during development; `npm run build` produces the client bundle and compiles the server. Do not place private credentials in `VITE_*` variables.
