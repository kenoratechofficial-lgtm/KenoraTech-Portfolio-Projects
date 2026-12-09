# KenoraTradeCatalog architecture

Independent Vite React client renders the b2b trade catalog UI from typed project data. Express REST API applies Helmet, CORS, rate limiting, JSON limits and centralized errors. Zod validates quote requests payloads; Mongoose persists records to MongoDB. Client/API deploy separately.
