FROM node:18-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=http://localhost:3006
ARG VITE_PRODUCT_API_URL=http://localhost:3003
ARG VITE_OTLP_URL=http://localhost:4318/v1/traces
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_PRODUCT_API_URL=${VITE_PRODUCT_API_URL}
ENV VITE_OTLP_URL=${VITE_OTLP_URL}
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s CMD wget -q -O /dev/null http://localhost/ || exit 1
CMD ["nginx", "-g", "daemon off;"]
