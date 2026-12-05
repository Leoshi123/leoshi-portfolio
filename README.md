# LeoshiFox Portfolio

A small portfolio that shows a project catalogue and lets you publish new
projects. The UI is React + TypeScript; the catalogue API is Python + FastAPI
with SQLite.

Live demo: https://leoshi-portfolio.pages.dev

Mirror: https://leoshi123.github.io/leoshi-portfolio/

## Why the app has two data sources

The frontend talks to a `ProjectRepository` interface with two implementations:

| Mode     | When it is used                    | Persistence                                  |
| -------- | ---------------------------------- | -------------------------------------------- |
| `local`  | `VITE_API_URL` is not set          | Browser `localStorage` (per-device demo mode) |
| `remote` | `VITE_API_URL` points at the API   | SQLite behind the FastAPI service             |

The static deployment runs in `local` mode, so the published site works without
a backend. Point it at the API when you host the Python service and every visitor
sees the same catalogue.

## Structure

```
leoshi-portfolio/
├─ api/                 FastAPI service, SQLite storage, pytest suite
├─ shared/              seed-projects.json shared by the API and the web app
└─ web/                 Vite + React + TypeScript frontend
```

## Run the API

```powershell
cd api
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env      # then set ADMIN_TOKEN
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --env-file .env
```

The API listens on http://localhost:8000. Interactive docs: `/docs`.

Endpoints:

- `GET /api/health`
- `GET /api/projects`
- `POST /api/projects` — requires `X-Admin-Token`
- `DELETE /api/projects/{id}` — requires `X-Admin-Token`

Run the tests:

```powershell
cd api
.\.venv\Scripts\python.exe -m pytest
```

## Run the web app

```powershell
cd web
npm install
npm run dev
```

To use the API instead of demo mode:

```powershell
Copy-Item .env.example .env.local   # VITE_API_URL=http://localhost:8000
```

Publishing then asks for the server `ADMIN_TOKEN` in the form.

## Environment variables

| Variable         | Where | Purpose                                          |
| ---------------- | ----- | ------------------------------------------------ |
| `ADMIN_TOKEN`    | API   | Secret required to publish or delete (min 12 chars) |
| `DATABASE_PATH`  | API   | SQLite file path (default `data/portfolio.db`)   |
| `CORS_ORIGINS`   | API   | Comma-separated allowed origins                  |
| `VITE_API_URL`   | Web   | API base URL; empty means demo mode              |
| `VITE_BASE`      | Web   | Build base path (GitHub Pages uses the repo name) |

## Deploy

### Frontend (Cloudflare Pages)

The production site is served by a Cloudflare Pages project named
`leoshi-portfolio` (direct upload, no Git integration). It lives at the domain
root, so the build must use base `/`:

```powershell
cd web
npm run build:cloudflare
wrangler pages deploy dist --project-name leoshi-portfolio --branch main
```

`wrangler` needs a Cloudflare API token with the *Pages:Edit* permission. Pass it
through the `CLOUDFLARE_API_TOKEN` environment variable for the command only;
never commit it or write it to a file in this repository.

### Frontend (GitHub Pages mirror)

The mirror is published from the `gh-pages` branch. To redeploy:

```powershell
cd web
npm run build
# copy web/dist to a clean checkout of the gh-pages branch and push
```

`web/.env.production` sets `VITE_BASE=/leoshi-portfolio/` for the GitHub Pages
subpath. `npm run build:cloudflare` overrides it to `/` on the command line.

### API (any Python host)

The API is a standard ASGI app. On Render, Fly.io, Railway or a VPS:

```bash
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Set `ADMIN_TOKEN` and `CORS_ORIGINS` (your Pages origin) in the host's
environment. SQLite needs a persistent disk; for ephemeral hosts, keep
`DATABASE_PATH` on a mounted volume or swap the repository implementation.

## Security notes

- The admin token is compared with `hmac.compare_digest` and is never stored in
  the frontend bundle.
- `ADMIN_TOKEN` is mandatory for writes: without it the API returns `503`
  instead of allowing anonymous publishing.
- Request bodies are validated by Pydantic (`extra="forbid"`, URL scheme checks,
  length limits), and the frontend validates the same rules before submitting.
- SQLite access uses parameterised statements only.
