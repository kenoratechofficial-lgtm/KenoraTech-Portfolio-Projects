# KenoraEvents architecture

Independent Vite React client renders the events UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates event rsvps payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
