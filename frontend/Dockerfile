# Frontend Dockerfile
FROM node:20-alpine AS build

WORKDIR /app

COPY frontend/package.json frontend/tsconfig.json frontend/vite.config.ts frontend/index.html frontend/vitest.setup.ts ./
COPY frontend/.eslintrc.cjs ./
COPY frontend/src ./src

RUN npm install && npm run build

FROM node:20-alpine AS runtime

WORKDIR /app

RUN npm install -g serve

COPY --from=build /app/dist ./dist

EXPOSE 4173

CMD ["serve", "-s", "dist", "-l", "4173"]
