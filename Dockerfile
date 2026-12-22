# ─────────────────────────────────────────────────────────────
# Site Kedi Tech (React + Vite) servi par Nginx
# Build :  docker build -t kedi-tech-web ./client
#          (option) --build-arg VITE_API_URL=https://api.kedi-tech.com
# ─────────────────────────────────────────────────────────────

# 1) Compilation du site
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Vide = l'API est servie sur le même domaine (/api routé par Traefik) : recommandé.
ARG VITE_API_URL=""
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

# 2) Serveur web statique, sans privilèges (écoute sur 8080)
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runner
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/healthz || exit 1
