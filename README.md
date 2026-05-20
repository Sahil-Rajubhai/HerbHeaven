# HerbHeaven

HerbHeaven is a full-stack plant learning app with an admin dashboard, plant exploration, audio narration generation, and a Sage chat assistant.

## Features

- Plant catalog and exploration views
- Plant audio narration generation (cached)
- Sage chat assistant (server-side proxy)
- User auth, profile, and admin management
- 3D plant model viewing

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Three Fiber
- Backend: Node.js, Express, MongoDB, Mongoose

## Repository Structure

- Backend: API server and scripts
- Frontend: React client and assets

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB (local or remote)

## Setup

### 1) Backend

```bash
cd Backend
npm install
```

Create a local env file:

```bash
cp .env.example .env
```

Set values in `.env`:

- `MONGO_URI`
- `JWT_SECRET`
- `PLANTNET_API_KEY`
- `GROQ_API_KEY`
- `GROQ_MODEL`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Start the server:

```bash
npm start
```

### 2) Frontend

```bash
cd Frontend
npm install
npm run dev
```

The frontend expects the backend to be reachable at `/api`. If you run them on different ports during development, set up a proxy or CORS accordingly.

## Admin Seed Script

To create an admin user (uses `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`):

```bash
cd Backend
node scripts/seedAdmin.js
```

## Scripts

### Backend

- `npm start` - start the API server

### Frontend

- `npm run dev` - start dev server
- `npm run build` - build for production
- `npm run preview` - preview production build
- `npm run lint` - lint source

## Security Notes

- Do not commit real secrets. Use `.env` locally and keep `.env.example` updated.
- The Sage chat runs through the backend to avoid exposing API keys in the browser.

## License

ISC (backend). Update if you plan to publish under a different license.
