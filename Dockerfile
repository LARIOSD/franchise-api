FROM node:22-alpine AS base

WORKDIR /app

ENV PORT=3000 \
    SQLITE_DB_PATH=/app/data/franchise_audit.db

RUN apk add --no-cache dumb-init \
 && addgroup -g 10001 -S app \
 && adduser -S -D -H -u 10001 -G app app \
 && mkdir -p /app/data \
 && chown -R app:app /app

FROM base AS deps

COPY package*.json ./
RUN npm ci

FROM deps AS build

COPY tsconfig.json ./
COPY src ./src

RUN npm run build

FROM deps AS dev

ENV NODE_ENV=development

COPY tsconfig.json ./
COPY src ./src

USER app

EXPOSE 3000

ENTRYPOINT ["dumb-init", "--"]
CMD ["npm", "run", "dev"]

FROM base AS prod-deps

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

FROM base AS prod

ENV NODE_ENV=production

COPY --chown=app:app package*.json ./
COPY --from=prod-deps --chown=app:app /app/node_modules ./node_modules
COPY --from=build --chown=app:app /app/dist ./dist

USER app

EXPOSE 3000

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/index.js"]