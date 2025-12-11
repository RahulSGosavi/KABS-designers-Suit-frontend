# Multi-stage build for frontend
# Using Node 20 LTS - Vite 7.2.2 requires Node 20.19+ or 22.12+
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Build the application
# Note: Vite build-time env vars are replaced at build time
ARG VITE_API_URL
ARG VITE_GOOGLE_API_KEY
ARG VITE_GOOGLE_CLIENT_ID
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_GOOGLE_API_KEY=$VITE_GOOGLE_API_KEY
ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID

RUN npm run build

# Production stage with nginx
FROM nginx:alpine

# Copy built files from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration template
# nginx:alpine automatically processes .template files in /etc/nginx/templates/
# using envsubst, substituting ${PORT} with the PORT environment variable
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

# Set default PORT (will be overridden by Render's PORT env var)
ENV PORT=80
ENV BACKEND_HOST=localhost
ENV BACKEND_PORT=8000

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

