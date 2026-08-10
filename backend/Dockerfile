# ---- Backend (Express API) ----
FROM node:18-alpine

WORKDIR /app

# Install deps first so Docker can cache this layer when only source changes
COPY package*.json ./
RUN npm install --omit=dev

COPY . .

# Folders the app writes uploaded files into
RUN mkdir -p public/resume public/profile

EXPOSE 4444

CMD ["node", "server.js"]
