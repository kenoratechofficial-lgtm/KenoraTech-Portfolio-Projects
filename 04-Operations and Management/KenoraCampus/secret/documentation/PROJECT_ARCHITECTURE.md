# KenoraCampus architecture

Independent Vite React client renders the campus management UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates campus requests payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
