# aithon-admin-panel

Admin panel for Aithon, built with React 19 and Vite 8.

## Run locally

```bash
npm install
npm run dev
```

Opens on http://localhost:3000 (the backend CORS setting already allows this origin).

To point at a different backend, copy .env.example to .env and set VITE_API_BASE_URL.
Default backend: https://hackathon-api.noukha.in

| Script | What it does |
| --- | --- |
| npm run dev | Local dev server on port 3000 |
| npm run build | Production build into build/ |
| npm run build:dev | Development build into build/ (used by the develop deploy) |
| npm run preview | Serve the built files locally |

## Features

- Backend connection test: a "Ping backend" button that calls GET /demo/ping and shows the JSON response.

## Deployment

Pushing to develop or main runs .github/workflows/deploy.yml, which builds the app
and uploads the build/ folder to S3 behind CloudFront.
