# KenoraCare architecture

Independent Vite React client renders the healthcare appointments UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates appointment requests payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
