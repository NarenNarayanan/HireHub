# HireHub Frontend

This app runs on [Vite](https://vitejs.dev) (migrated from Create React App).

## Available Scripts

### `npm run dev`
Starts the Vite dev server at http://localhost:3000 with hot module reload.

### `npm run build`
Builds the app for production into the `build/` folder.

### `npm run preview`
Serves the production build locally (at http://localhost:3000) so you can
sanity-check a build before deploying it.

## Environment variables
Copy `.env.example` to `.env` and adjust as needed. Vite only exposes
variables prefixed with `VITE_` to client code (see `src/lib/apiList.js`).
