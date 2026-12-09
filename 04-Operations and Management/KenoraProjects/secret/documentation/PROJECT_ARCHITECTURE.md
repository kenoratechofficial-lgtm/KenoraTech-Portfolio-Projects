# KenoraProjects architecture

Independent Vite React client renders the project management UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates project tasks payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
