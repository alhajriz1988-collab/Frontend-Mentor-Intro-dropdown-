# المرحلة الأولى: بناء
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# next.config.ts يحفظ عنوان الـ API أثناء البناء، لذلك نحتاجه هنا وليس عند التشغيل فقط
ARG API_URL
ENV API_URL=$API_URL BUILD_STANDALONE=true NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# المرحلة الثانية: التشغيل فقط
FROM node:24-alpine
WORKDIR /app
ARG API_URL
ENV API_URL=$API_URL NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000

COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static

# يحفظ Next.js هنا الصور بعد تصغيرها، والمستخدم node يحتاج إذن الكتابة
RUN install -d -o node .next/cache

USER node
EXPOSE 3000
CMD ["node", "server.js"]
