# KenoraSupport setup

Prerequisites: Node.js 20+ and npm. Each app installs dependencies in its own folder. From the collection root, run:

```powershell
npm install --prefix "05-Technology-and-Support/KenoraSupport/server"
npm install --prefix "05-Technology-and-Support/KenoraSupport/client"
```

Copy each package's .env.example to .env. Leave MONGODB_URI blank for temporary in-memory demo storage, or configure MongoDB for persisted records. Never place private values in VITE variables. To start the checked local demo, run ./start-demo.ps1 -ProjectName KenoraSupport from the collection root. Client and API ports are listed in portfolio-projects.json.
