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

- Login for admins only (POST /auth/login). Accounts with role "user" are refused.
  Make an admin in the backend repo with: npm run create-admin -- --email you@example.com --name "Your Name"
- Stays logged in after a page refresh. Expired access tokens are refreshed automatically (POST /auth/refresh).
- Users list (GET /admin/users): newest 100 users and the total count.
- Logout (POST /auth/logout) cancels the session on the server too.
- Backend connection test: a "Ping backend" button that calls GET /demo/ping and shows the JSON response.

Tokens are kept in localStorage. Do not add untrusted third-party scripts to this site, because any script on the page could read them.

## Deployment

Pushing to develop or main runs .github/workflows/deploy.yml, which builds the app
and uploads the build/ folder to S3 behind CloudFront.
