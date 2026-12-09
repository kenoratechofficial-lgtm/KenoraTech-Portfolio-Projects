# KenoraStock architecture

Independent Vite React client renders the inventory management UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates stock adjustments payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
