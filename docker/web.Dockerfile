# Dockerfile — Angular 22 frontend dev server
# Builds the Angular app container for local development.
# For production, a separate build stage generates static files.
#
# Build context is the REPO ROOT (see docker-compose.yml), so every COPY path
# below is relative to the repository, not to this folder.

FROM node:24-alpine AS base

WORKDIR /app

# Install dependencies first (layer caching)
COPY src/web/ai-hub-web/package*.json ./
RUN npm ci --legacy-peer-deps

# Copy source
COPY src/web/ai-hub-web/ ./

EXPOSE 4200

# Dev server with HMR. --host 0.0.0.0 is required, otherwise ng serve binds
# to 127.0.0.1 inside the container and the port mapping is unreachable.
CMD ["npm", "run", "start", "--", "--host", "0.0.0.0"]
