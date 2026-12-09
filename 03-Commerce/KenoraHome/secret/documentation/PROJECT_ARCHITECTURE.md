# KenoraHome architecture

Independent Vite React client renders the home services UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates service requests payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
