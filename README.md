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

## Build the Cloudflare portfolio demos

Run this from the repository root on Windows after installing each client's dependencies:

```powershell
npm run build:cloudflare
```

Upload the contents of `cloudflare pages upload/` to Cloudflare Pages, or upload `cloudflare-pages-upload.zip`. The folder contains a portfolio index and all 25 demos in their own subfolders. Each demo has separate Home, browse/detail, activity/workspace, and contact pages; the restaurant demo has its own menu, reservation, story, and cart pages. The project home pages include bundled hero photography matched to their category; fashion, electronics, grocery, trade, property, and hotel listings include individual photos; KenoraDine has its own food photography. Subtle entrance, hover, and image animations include support for reduced-motion preferences. The sample interactions save to the current visitor's browser only, so visitors do not share demo data.

The Cloudflare upload is frontend-only. It does not include Node/Express servers or connect to MongoDB. The MongoDB APIs remain in each project's `server/` folder and need to be deployed and configured separately for shared persistent data. Do not put MongoDB credentials in a frontend or static upload.


