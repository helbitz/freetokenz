# Dockerfile — Angular 22 frontend dev server
# Builds the Angular app container for local development.
# For production, a separate build stage generates static files.

FROM node:24-alpine AS base

WORKDIR /app

# Install dependencies first (layer caching)
COPY package*.json ./
RUN npm ci --legacy-peer-deps

# Copy source
COPY . .

EXPOSE 4200

# Dev server with HMR
CMD ["npm", "run", "start"]
