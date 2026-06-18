FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache dumb-init curl
COPY --from=builder /app/node_modules ./node_modules
COPY . .
RUN mkdir -p uploads logs

EXPOSE 5000
ENV NODE_ENV=production

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD curl -f http://localhost:5000/api/health || exit 1

USER node
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "src/server.js"]
