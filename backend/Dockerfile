FROM node:20-alpine

RUN apk add --no-cache python3 make g++
RUN npm install -g pnpm

WORKDIR /app/backend

ENV MEDUSA_ADMIN_DISABLE_CSP=true

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --shamefully-hoist

COPY patch-build.mjs ./
RUN node patch-build.mjs

COPY . .
RUN cp .env.template .env

ARG MEDUSA_ADMIN_BACKEND_URL=https://api.souilem-lighting.com
RUN MEDUSA_ADMIN_BACKEND_URL=$MEDUSA_ADMIN_BACKEND_URL npx medusa build

RUN mkdir -p admin/dist .medusa/admin && \
    if [ -d ".medusa/server/public/admin" ]; then \
      cp -r .medusa/server/public/admin/* admin/dist/ || true; \
      cp -r .medusa/server/public/admin/* .medusa/admin/ || true; \
    fi

EXPOSE 9000

CMD sh -c "npx medusa db:migrate && cd /app/backend/.medusa/server && npx medusa start"
