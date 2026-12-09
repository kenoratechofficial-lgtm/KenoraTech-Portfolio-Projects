# KenoraPulse architecture

Independent Vite React client renders the service monitoring UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates monitor checks payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
