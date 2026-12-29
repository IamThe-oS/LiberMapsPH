# LiberMapsPH

Community-driven map and review directory for discovering public, school, special, and research libraries across the Philippines.

## Stack

- **Frontend (`client/`):** Vite, React 18, TypeScript, Tailwind CSS, React Router, Leaflet (`react-leaflet`), Lucide Icons
- **Backend (`server/`):** Node.js, Express REST API (`/api/v1/*`), Mongoose (`2dsphere` GeoJSON index), Passport Local sessions (`connect-mongo`)
- **Maps (free, no API key):** CARTO Voyager (Road), Esri World Imagery (Satellite + Labels), CARTO Dark Matter (Dark), and OpenStreetMap Nominatim geocoding
- **Uploads:** Multer + Cloudinary (optional in local dev; gracefully degrades if env vars are unset)
- **Testing & CI:** `node:test` + Supertest (server), Vitest + Testing Library + TypeScript (client), GitHub Actions

## Local Setup

1. Copy `.env.example` to `server/.env` and fill in `MONGODB_URI` and `SESSION_SECRET` (Cloudinary vars are optional).
2. Install dependencies:
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```
3. Seed sample Philippine libraries:
   ```bash
   npm run seed
   ```
4. Run API and React client in separate terminals:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
   Open `http://localhost:5173`. Vite proxies `/api` requests to the Express server on port `3000`.

## Scripts

- `npm run test:server` — Run backend unit and Supertest integration tests
- `npm run test:client` — Run React component tests via Vitest
- `npm run typecheck` — Strict TypeScript check
- `npm run build` — Build `client/dist` (served automatically by Express in production)

## Git Workflow

- Feature branches off `main` (e.g. `feat/react-ts-redesign`)
- Atomic commits adhering to [Conventional Commits](https://www.conventionalcommits.org/) (`feat(scope): ...`, `refactor(scope): ...`, `test: ...`, `chore(scope): ...`)
