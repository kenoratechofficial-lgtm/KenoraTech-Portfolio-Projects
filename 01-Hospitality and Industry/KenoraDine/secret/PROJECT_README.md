# KenoraDine

A responsive neighbourhood restaurant website for seasonal menu browsing, basket building, location discovery and reservation requests. The visual identity uses warm editorial photography, botanical green and a restrained serif display face.

## Stack
- Client: React 19, TypeScript, Vite, Lucide React, CSS.
- Server: Node.js, Express, TypeScript, MongoDB/Mongoose, Zod.

## Run locally
Install dependencies separately with `npm install --prefix 01-Hospitality-and-Industry/KenoraDine/server` and `npm install --prefix 01-Hospitality-and-Industry/KenoraDine/client`. Use `start-demo.ps1 -ProjectName KenoraDine` to start its client on port 5173 and API on port 5101. MongoDB is optional for a demo; without it, the API keeps submitted reservations in memory until the server stops.

## Features and limits
Menu category filters and basket quantity/total are functional in browser state. Reservation submissions validate through the API, with MongoDB persistence when configured. Online checkout, admin tools, email confirmation, authentication, and production deployment are not implemented. Menu content is currently bundled as sample data. See `notes/PROJECT_STATUS.md`.

