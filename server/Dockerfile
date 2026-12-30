# Build from the repository root: docker build -f server/Dockerfile -t mahjong-ntb .
FROM node:22-alpine
WORKDIR /srv
COPY server/package.json server/package-lock.json server/
RUN npm ci --omit=dev --prefix server
COPY app app
COPY server server
WORKDIR /srv/server
USER node
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "index.js"]
