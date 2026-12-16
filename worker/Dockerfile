# Encodes one uploaded video to adaptive HLS. Runs as a Cloud Run job; see README.md.
FROM node:24-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src

USER node
CMD ["node", "src/main.ts"]
