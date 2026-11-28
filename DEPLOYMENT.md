# One repository, one Vercel project, one Render Blueprint

This repo contains 25 React frontends and 25 Node APIs. The deployment uses:

- One GitHub repository as the source for both hosts.
- One Vercel project. The project landing page is `/`; each site is served at its own path, such as `/kenora-dine/`.
- One Render Blueprint that creates 25 API services from this same repo.
- One MongoDB database connection shared by all APIs. Each API writes to its own explicit collection.

## Connect the repository

1. Push this folder to one GitHub repository. A private repo is fine.
2. In Vercel, import that repository as one project and keep the root directory at `.`. The root [`vercel.json`](vercel.json) runs the multi-site build and publishes `dist/`. The `build:vercel` script installs and builds each client, then places the clients under their URL paths.
3. Let Vercel make its first deployment. Note the project's production origin, for example `https://your-project.vercel.app`.
4. In Render, create one Environment Group named exactly `kenora-shared-settings` before syncing the Blueprint. Add these two variables:
   - `MONGODB_URI`: the same MongoDB Atlas connection string for one database, for example with `/kenoratech` as its database name. Keep the credential private.
   - `CLIENT_URL`: the Vercel production origin only, such as `https://your-project.vercel.app` (no project path and no trailing slash).
5. In Render, create a Blueprint from the same GitHub repository. Render reads the root [`render.yaml`](render.yaml) and creates all 25 APIs. Each API receives both values from the one shared Environment Group.

The Atlas network access settings must allow Render to connect. Do not put the real MongoDB connection string in GitHub, Vercel, or this document.

## Project URLs and database collections

All frontend links use the one Vercel origin. Each API URL is based on its Render service name; the frontend build sets `VITE_API_URL` automatically.

| Project | Vercel path | Render API base | MongoDB collection |
| --- | --- | --- | --- |
| KenoraAcademy | `/kenora-academy/` | `https://kenora-academy-api.onrender.com/api/v1` | `kenoraacademyrecords` |
| KenoraBackup | `/kenora-backup/` | `https://kenora-backup-api.onrender.com/api/v1` | `kenorabackuprecords` |
| KenoraCampus | `/kenora-campus/` | `https://kenora-campus-api.onrender.com/api/v1` | `kenoracampusrecords` |
| KenoraCare | `/kenora-care/` | `https://kenora-care-api.onrender.com/api/v1` | `kenoracarerecords` |
| KenoraCRM | `/kenora-crm/` | `https://kenora-crm-api.onrender.com/api/v1` | `kenoracrmrecords` |
| KenoraDine | `/kenora-dine/` | `https://kenora-dine-api.onrender.com/api/v1` | `reservations` |
| KenoraElectro | `/kenora-electro/` | `https://kenora-electro-api.onrender.com/api/v1` | `kenoraelectrorecords` |
| KenoraEstates | `/kenora-estates/` | `https://kenora-estates-api.onrender.com/api/v1` | `kenoraestatesrecords` |
| KenoraEvents | `/kenora-events/` | `https://kenora-events-api.onrender.com/api/v1` | `kenoraeventsrecords` |
| KenoraFashion | `/kenora-fashion/` | `https://kenora-fashion-api.onrender.com/api/v1` | `kenorafashionrecords` |
| KenoraGrowth | `/kenora-growth/` | `https://kenora-growth-api.onrender.com/api/v1` | `kenoragrowthrecords` |
| KenoraHome | `/kenora-home/` | `https://kenora-home-api.onrender.com/api/v1` | `kenorahomerecords` |
| KenoraIndustrial | `/kenora-industrial/` | `https://kenora-industrial-api.onrender.com/api/v1` | `kenoraindustrialrecords` |
| KenoraLaunch | `/kenora-launch/` | `https://kenora-launch-api.onrender.com/api/v1` | `kenoralaunchrecords` |
| KenoraLearn | `/kenora-learn/` | `https://kenora-learn-api.onrender.com/api/v1` | `kenoralearnrecords` |
| KenoraMart | `/kenora-mart/` | `https://kenora-mart-api.onrender.com/api/v1` | `kenoramartrecords` |
| KenoraProductLaunch | `/kenora-product-launch/` | `https://kenora-product-launch-api.onrender.com/api/v1` | `kenoraproductlaunchrecords` |
| KenoraProjects | `/kenora-projects/` | `https://kenora-projects-api.onrender.com/api/v1` | `kenoraprojectsrecords` |
| KenoraPulse | `/kenora-pulse/` | `https://kenora-pulse-api.onrender.com/api/v1` | `kenorapulserecords` |
| KenoraSecure | `/kenora-secure/` | `https://kenora-secure-api.onrender.com/api/v1` | `kenorasecurerecords` |
| KenoraSpeed | `/kenora-speed/` | `https://kenora-speed-api.onrender.com/api/v1` | `kenoraspeedrecords` |
| KenoraStay | `/kenora-stay/` | `https://kenora-stay-api.onrender.com/api/v1` | `kenorastayrecords` |
| KenoraStock | `/kenora-stock/` | `https://kenora-stock-api.onrender.com/api/v1` | `kenorastockrecords` |
| KenoraSupport | `/kenora-support/` | `https://kenora-support-api.onrender.com/api/v1` | `kenorasupportrecords` |
| KenoraTradeCatalog | `/kenora-trade-catalog/` | `https://kenora-trade-catalog-api.onrender.com/api/v1` | `kenoratradecatalogrecords` |

## What happens after setup

- A push to the GitHub repo triggers a new Vercel build and updates all 25 frontend paths together.
- The Render Blueprint updates the 25 API services from the same push.
- The 25 APIs use the same URI and database, while their model schemas name separate MongoDB collections. Collection names retain the current Mongoose defaults so existing local data is not silently moved to a new collection.
- The home page at `/` links to all 25 projects.

## Free-plan limits

Vercel Hobby can connect this single project to Git and is intended for personal, non-commercial use. All 25 sites share one Vercel domain and deploy together; they do not each get a separate Vercel domain. See [Vercel Hobby limits](https://vercel.com/docs/limits) and [Vercel Hobby plan](https://vercel.com/docs/plans/hobby).

Render's Blueprint marks all API services as `free`. Free services sleep after 15 minutes without traffic, and the 750 free instance-hours are shared across the workspace each month. Twenty-five APIs can deploy on the free plan, but they will not all stay awake continuously within that shared allowance. See [Render free instances](https://render.com/docs/free).

