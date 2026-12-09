# KenoraProductLaunch architecture

Independent Vite React client renders the product marketing UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates waitlist signups payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
