# KenoraSecure architecture

Independent Vite React client renders the security reporting UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates security findings payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
