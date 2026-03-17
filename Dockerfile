FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat openssl

# ── Bağımlılıklar + Derleme ─────────────────────────────────────────────────
FROM base AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
COPY prisma ./prisma

# postinstall (prisma generate) atlıyoruz — aşağıda kendimiz çalıştırıyoruz
ENV PRISMA_SKIP_POSTINSTALL_GENERATE=true
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm ci --ignore-scripts

# Prisma client üret (yalnızca gerekli platform binary'leri schema'da tanımlı)
RUN npx prisma generate

COPY . .
RUN npm run build

# ── Üretim imajı ────────────────────────────────────────────────────────────
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public        ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next         ./.next
COPY --from=builder --chown=nextjs:nodejs /app/node_modules  ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/package.json  ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/prisma        ./prisma

COPY entrypoint.sh ./entrypoint.sh
RUN sed -i 's/\r//' ./entrypoint.sh && chmod +x ./entrypoint.sh && chown nextjs:nodejs ./entrypoint.sh

USER nextjs

EXPOSE 3000

ENTRYPOINT ["/bin/sh", "./entrypoint.sh"]
