# ---- Frontend (Vite dev server) ----
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .

EXPOSE 3000

# vite.config.js already sets server.host=true and server.watch.usePolling=true,
# which is Vite's equivalent of CRA's old CHOKIDAR_USEPOLLING - needed so file
# changes on a bind-mounted volume are picked up, and so the dev server is
# reachable from outside the container.
CMD ["npm", "run", "dev"]
