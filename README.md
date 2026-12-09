# KenoraTech portfolio demos

The 25 independent demos are organized into five numbered category folders. Each project contains `client/`, `server/`, and `secret/` documentation. Every client and server installs and locks its own dependencies inside its own folder.

## Install and launch a demo

Install the two packages for the project you want to show (example: KenoraDine):

```powershell
npm install --prefix "01-Hospitality-and-Industry/KenoraDine/server"
npm install --prefix "01-Hospitality-and-Industry/KenoraDine/client"
.\start-demo.ps1 -ProjectName KenoraDine
```

The launcher also installs missing client/server dependencies on first use. Use `.\stop-demo.ps1 -ProjectName KenoraDine` when finished. Replace the project name with any of the 25 names in the category folders. Each project uses its own dependency folders, and multiple demos can run together on unique ports. MongoDB can stay blank for temporary in-memory demo mode.

## Categories

- `01-Hospitality-and-Industry`
- `02-Growth-and-Launch`
- `03-Commerce`
- `04-Operations-and-Management`
- `05-Technology-and-Support`

See `PORTFOLIO_INTEGRATION.md` and `PROJECT_COMPLETION_REPORT.md` for project links and current verification status. Importable metadata is in `portfolio-projects.json`.


