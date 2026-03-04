# Broadcast Frontend

This is a minimal React (Vite) frontend scaffold for the backend in the parent repository.

Quick start:

```bash
cd broadcast
npm install
npm run dev
```

The dev server runs on `http://localhost:3000` by default. The frontend calls the backend API at `http://localhost:8000/api/` by default; change `VITE_API_URL` in `.env` if needed.

Notes:
- CORS must allow `http://localhost:3000` (backend `core/settings.py` already includes it).
- Endpoints assumed: `GET /api/messages/`, `POST /api/messages/`, `GET /api/clients/`. Adjust `src/api.js` or backend routes if they differ.

Authentication / JWT

- This frontend includes a simple login page that POSTs to `POST /api/token/` (relative to the `VITE_API_URL`). The expected response is a JSON object containing the access token (for example `{ "access": "..." }` or `{ "token": "..." }`). The token will be stored in `localStorage` and sent in the `Authorization: Bearer <token>` header for subsequent requests.

Environment variables

- Create a `.env` file in `broadcast/` with an override if your API is not at the default:

```bash
# broadcast/.env
VITE_API_URL=http://localhost:8000/api/
```

Run notes

- If you deleted `db.sqlite3` earlier, recreate it by running `python manage.py migrate` in the backend before using the frontend.
