# ---------- Estágio 1: build da aplicação Angular ----------
FROM node:24-alpine AS build
WORKDIR /app

# Instala dependências primeiro para aproveitar o cache de camadas.
# O package-lock.json está no .gitignore: usa `npm ci` se existir, senão `npm install`.
COPY package.json package-lock.json* ./
RUN --mount=type=cache,target=/root/.npm \
    if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; \
    else npm install --no-audit --no-fund; fi

COPY . .
RUN npx ng build --configuration production

# ---------- Estágio 2: servidor estático Nginx ----------
FROM nginx:1.29-alpine AS runtime

# Backends para onde o Nginx encaminha as chamadas relativas do build de produção
# (/chat e /api/v1, definidas em src/environments/environment.ts). Sobrescreva com -e.
ENV CHAT_API_UPSTREAM=http://host.docker.internal:8000 \
    API_UPSTREAM=http://host.docker.internal:5170 \
    NGINX_ENVSUBST_FILTER="^(CHAT_API_UPSTREAM|API_UPSTREAM)$"

RUN rm -f /etc/nginx/conf.d/default.conf
COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/ragFront/browser /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- http://127.0.0.1/healthz || exit 1
