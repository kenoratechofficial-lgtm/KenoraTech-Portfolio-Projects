# KenoraBackup architecture

Independent Vite React client renders the backup management UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates backup jobs payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
