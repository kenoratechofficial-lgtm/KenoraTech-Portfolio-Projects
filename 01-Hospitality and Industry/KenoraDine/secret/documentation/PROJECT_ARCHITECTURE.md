# Project architecture

`client/` is a Vite single page application. The UI currently owns sample menu data and basket state; reservation form posts to the API. `server/` is an Express REST API with Helmet, CORS, rate limiting and centralized error mapping. The reservation route parses payloads with Zod and persists through the Mongoose `Reservation` model. MongoDB is the only persistence layer. Deployment is split between static client hosting and a Node API host.
