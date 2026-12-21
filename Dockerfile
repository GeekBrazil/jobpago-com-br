# Imagem pro Coolify — mesmo padrão do motor-sites/allancandido-com.
#
# `output: "standalone"` no next.config: o build resolve o que vai pra
# imagem final, ~150MB em vez de arrastar o node_modules inteiro.

FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001

# Artigos do admin fora da imagem: ARTICLES_FILE_PATH aponta para /app/data,
# que no Coolify precisa ser um volume persistente (senao o deploy volta
# para a copia do repositorio e apaga os artigos criados no servidor).
ENV ARTICLES_FILE_PATH=/app/data/articles.json
RUN mkdir -p /app/data && chown nextjs:nodejs /app/data

COPY --from=build /app/public ./public
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
