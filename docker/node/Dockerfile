FROM node:24-bookworm-slim

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    HOME=/tmp

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --cache=/root/.npm --include=dev --no-audit --no-fund

ARG HOST_UID=1000
ARG HOST_GID=1000
RUN mkdir .next && chown "$HOST_UID:$HOST_GID" .next
USER ${HOST_UID}:${HOST_GID}
CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]
