# Build from the repository root: docker build -f server/Dockerfile -t mahjong-ntb .
FROM node:22-alpine
WORKDIR /srv
COPY package.json ./
COPY app/engine app/engine
COPY tools tools
COPY server server
ENV DATA_DIR=/data
VOLUME /data
EXPOSE 8109
CMD ["node", "server/index.js"]
