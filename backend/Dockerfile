# MoodTrace 后端镜像：Express + tsx（无构建步骤，适合练手项目）
FROM node:22-alpine

WORKDIR /app

# 先装依赖，利用 Docker 层缓存
COPY package.json package-lock.json ./
RUN npm ci

# 再拷源码
COPY . .

# Render 等平台通过 PORT 环境变量注入端口，应用已支持
EXPOSE 4000

CMD ["npm", "start"]
