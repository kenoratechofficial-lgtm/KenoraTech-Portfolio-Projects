# KenoraProductLaunch setup

Prerequisites: Node.js 20+ and npm. Each app installs dependencies in its own folder. From the collection root, run:

```powershell
npm install --prefix "02-Growth-and-Launch/KenoraProductLaunch/server"
npm install --prefix "02-Growth-and-Launch/KenoraProductLaunch/client"
```

Copy each package's .env.example to .env. Leave MONGODB_URI blank for temporary in-memory demo storage, or configure MongoDB for persisted records. Never place private values in VITE variables. To start the checked local demo, run ./start-demo.ps1 -ProjectName KenoraProductLaunch from the collection root. Client and API ports are listed in portfolio-projects.json.
