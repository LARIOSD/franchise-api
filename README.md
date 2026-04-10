# franchise-api

TypeScript backend integrating Pokemon and Digimon data using PokeAPI and Digi-API. Implements hexagonal architecture, normalizes heterogeneous data, and exposes features like abilities and evolutions with strong typing and a clean, decoupled design.

TypeScript API built with Express and Inversify that queries franchise data such as Pokemon and Digimon from external configuration sent in the request. The application exposes HTTP endpoints, validates input parameters, and stores request audit logs in a local SQLite database.

## Requirements

- Node.js 22 or later
- npm
- Docker and Docker Compose (optional)

## Environment Variables

You can use `.env.example` as a reference:

```env
PORT=3000
IS_HTTPS=false
HTTPS_KEY_PATH=
HTTPS_CERT_PATH=
ALLOW_INSECURE_TLS=false
SQLITE_DB_PATH=./data/franchise_audit.db
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=30
```

- `PORT`: port where the API listens.
- `IS_HTTPS`: enables HTTPS when set to `true`.
- `HTTPS_KEY_PATH`: path to the private key when `IS_HTTPS=true`.
- `HTTPS_CERT_PATH`: path to the certificate when `IS_HTTPS=true`.
- `ALLOW_INSECURE_TLS`: allows skipping TLS validation in outgoing calls to external APIs.
- `SQLITE_DB_PATH`: path to the SQLite file used for auditing.
- `RATE_LIMIT_WINDOW_MS`: time window in milliseconds used to count incoming requests.
- `RATE_LIMIT_MAX_REQUESTS`: maximum number of requests allowed per IP during the configured window.

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. The API will be available at:

```text
http://localhost:3000
```

If you want to start the server with HTTPS, define these variables before running it:

```env
IS_HTTPS=true
HTTPS_KEY_PATH=./certs/server.key
HTTPS_CERT_PATH=./certs/server.crt
```

With that configuration, the API will be available at `https://localhost:3000`.

## Run with Docker

For development:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

This setup mounts the source code inside the container, exposes the API at `http://localhost:3000`, and persists SQLite in a named Docker volume so it does not mix with the database used by local `npm run dev`.

For production:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
```

Optionally, you can change the published port with:

```bash
APP_PORT=3000 docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
```

The application uses SQLite, so no separate database container is started. The `franchise_audit.db` file is persisted in the `./data` folder, which is the only intended writable path for the production container.

In production, it is recommended to terminate TLS outside the container with a reverse proxy such as Nginx, Traefik, or Caddy. The included Docker configuration assumes internal HTTP traffic and publishes the service only on `127.0.0.1` for controlled exposure.

If you need to run the app with HTTPS inside the container, you must mount the files referenced by `HTTPS_KEY_PATH` and `HTTPS_CERT_PATH` and adapt the `healthcheck` to use HTTPS.

## Main Endpoint

The API exposes the endpoint:

```text
GET /api/:franchise/:version
```

Incoming traffic to `/api` is rate limited per IP. By default, the API allows
30 requests per minute for each client.

You can also verify that the service is running with:

```text
GET /health-check
```

Example:

```bash
curl http://localhost:3000/health-check
```
