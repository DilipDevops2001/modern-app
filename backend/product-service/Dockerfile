FROM node:18-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

FROM node:18-alpine
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json ./
COPY tracing.js ./
COPY src ./src
ENV NODE_ENV=production
EXPOSE 3003
USER node
CMD ["node", "--require", "./tracing.js", "src/server.js"]
