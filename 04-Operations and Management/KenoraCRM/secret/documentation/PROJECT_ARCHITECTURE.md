# KenoraCRM architecture

Independent Vite React client renders the customer relationship management UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates lead records payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
