import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  // Note for future reference: an earlier revision of this project kept its
  // React components as plain .js files containing JSX (a CRA holdover) and
  // needed an esbuild loader override here to parse them. The Tailwind/MUI
  // migration renamed every component to .jsx, which Vite/esbuild handle
  // as JSX by default, so that override has been removed. If you ever add
  // a plain .js file containing JSX again, rename it to .jsx rather than
  // reintroducing a global loader override — a global override applies to
  // every file esbuild touches (including these .jsx files) and breaks the
  // production build.

  server: {
    // Keep CRA's old port (3000) so nothing else has to change: the backend's
    // CORS_ORIGIN default and anything you've bookmarked both still work.
    port: 3000,
    strictPort: true,
    // Needed so the dev server is reachable from outside a Docker container
    // (matches the old CHOKIDAR_USEPOLLING setup used for the CRA dev server).
    host: true,
    watch: {
      usePolling: true,
    },

    // Not required right now: src/lib/apiList.js already calls the backend
    // with an absolute URL (http://localhost:4444) and the backend already
    // sends CORS headers (see backend/server.js), so requests work without a
    // proxy. Uncomment this if you ever switch apiList.js to relative paths
    // (e.g. "/api/jobs") instead of absolute ones:
    //
    // proxy: {
    //   "/api": "http://localhost:4444",
    //   "/auth": "http://localhost:4444",
    //   "/upload": "http://localhost:4444",
    //   "/host": "http://localhost:4444",
    // },
  },

  build: {
    // Keep CRA's old output folder name ("build") instead of Vite's default
    // ("dist") so .gitignore, .dockerignore, and any deploy scripts that
    // already reference "build" don't need to change.
    outDir: "build",
  },
});
