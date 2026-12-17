# Stage 1: install dependencies
FROM node:24-slim AS deps
WORKDIR /app
RUN npm install -g pnpm@11.21.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# Stage 2: build the app
FROM node:24-slim AS build
WORKDIR /app
RUN npm install -g pnpm@11.21.0
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The browser calls /api on the web app's own address, and Next forwards it to the API (see next.config.ts).
ARG API_URL=http://api:4000
ENV API_URL=$API_URL
ENV NEXT_PUBLIC_API_URL=
RUN mkdir -p public && pnpm build

# Stage 3: a small image that only runs the built app
FROM node:24-slim AS run
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
