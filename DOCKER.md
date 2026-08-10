# Running HireHub with Docker

This avoids installing Node, npm, or MongoDB on your laptop at all — everything
runs inside containers.

## One-time setup
Install Docker Desktop (Mac/Windows) or Docker Engine (Linux).

## Run everything
```bash
docker compose up
```
First run will build the images (installs node_modules *inside* the containers,
not on your host disk) and pull the MongoDB image. Subsequent runs are fast
because Docker caches the image layers.

- Frontend: http://localhost:3000
- Backend:  http://localhost:4444
- Mongo:    localhost:27017 (if you want to inspect it with Compass/mongosh)

Stop everything:
```bash
docker compose down
```
Add `-v` to also delete the database contents (`docker compose down -v`).

## How the pieces fit together (useful to actually understand, not just run)

- **Three services**: `mongo`, `backend`, `frontend` — each is its own container,
  isolated from your host machine and from each other, communicating over a
  private Docker network that Compose creates automatically.
- **Service name = hostname**: the backend connects to Mongo via
  `mongodb://mongo:27017/...` — `mongo` isn't a real domain, it's the *service
  name* from `docker-compose.yml`. Docker's internal DNS resolves it to
  whichever container is running that service. This is why we don't hardcode
  an IP or `localhost` (inside the backend container, `localhost` would mean
  the backend container itself, not the Mongo one).
- **Bind mounts for live-reload**: `./backend:/app` maps your local `backend/`
  folder into the container, so when you edit a file on your laptop, the
  container sees the change immediately (nodemon/Vite's dev server picks it up)
  — you're not rebuilding the image every time you edit code.
- **The `/app/node_modules` trick**: right after the bind mount, we also mount
  an anonymous volume at `/app/node_modules`. Without this, the bind mount
  would overwrite the container's `node_modules` (installed during `docker
  build`) with your host's `backend/node_modules` folder — which may not even
  exist, or may have been installed for a different OS/architecture. This line
  tells Docker "keep the container's own copy of this specific folder."
- **Named volumes for data that must survive restarts**: `mongo-data`,
  `uploads-resume`, `uploads-profile` are Docker-managed volumes (not tied to
  your project folder) so your database and uploaded files aren't wiped out
  every time you run `docker compose down`.
- **`.dockerignore`**: mirrors `.gitignore` — keeps `node_modules` and `.env`
  out of the build context so images build faster and secrets don't leak into
  an image layer.

## What to say if asked about it in an interview
Be ready to explain, in your own words, the four bullet points above — service
discovery via DNS, why bind mounts + the anonymous-volume trick are needed for
live reload, and why named volumes exist for the database. That's the part
that actually demonstrates understanding, not the fact that a
`docker-compose.yml` file exists.
