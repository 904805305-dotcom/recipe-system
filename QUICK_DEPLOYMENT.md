# 配方管理系统 - 快速部署指南

## 🚀 三种快速部署方案

### 方案 1: 免费云服务（推荐新手）

#### 1.1 Render (推荐)
- **优势**: 免费套餐，自动 SSL，简单易用
- **限制**: 512MB 内存，休眠后冷启动
- **适合**: 个人使用、测试

**部署步骤**:
1. 注册 Render 账号: https://render.com
2. Fork 项目到 GitHub
3. 在 Render 创建 Web Service
4. 连接 GitHub 仓库
5. 自动部署完成

**配置文件** (`render.yaml`):
```yaml
services:
  - type: web
    name: recipe-system
    env: node
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: PORT
        value: 5001
```

#### 1.2 Railway
- **优势**: 免费 $5 信用额度，支持数据库
- **限制**: 超出额度后收费
- **适合**: 小型项目

**部署步骤**:
1. 注册 Railway: https://railway.app
2. 创建新项目
3. 部署 GitHub 仓库
4. 自动配置完成

#### 1.3 Vercel
- **优势**: 全球 CDN，自动 HTTPS
- **限制**: 主要用于前端，后端需配置
- **适合**: 静态站点 + API

### 方案 2: 低成本云服务器（推荐中小企业）

#### 2.1 阿里云学生机
- **价格**: ¥9.9/月（学生） / ¥200/月（普通）
- **配置**: 2核4G
- **适合**: 正式使用

#### 2.2 腾讯云轻量服务器
- **价格**: ¥150/月起
- **配置**: 2核4G
- **适合**: 小团队

### 方案 3: Docker 一键部署（推荐开发者）

#### 3.1 创建 Dockerfile

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# 复制依赖文件
COPY package*.json ./

# 安装依赖
RUN npm ci --only=production

# 复制项目文件
COPY . .

# 创建数据目录
RUN mkdir -p data uploads public

# 暴露端口
EXPOSE 5001

# 启动服务
CMD ["node", "server.js"]
```

#### 3.2 创建 docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5001:5001"
    volumes:
      - ./data:/app/data
      - ./uploads:/app/uploads
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - PORT=5001
```

#### 3.3 一键部署命令

```bash
# 1. 克隆项目
git clone your_repository
cd recipe-system

# 2. 启动服务
docker-compose up -d

# 3. 查看日志
docker-compose logs -f

# 4. 访问系统
# http://your_server_ip:5001
```

## 📱 快速部署（5分钟内）

### 方法 A: 使用自动化脚本（最简单）

```bash
# 在云服务器上运行
curl -fsSL https://raw.githubusercontent.com/your-repo/deploy-cloud.sh | bash
```

### 方法 B: 手动部署（10分钟）

```bash
# 1. 安装 Node.js
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18

# 2. 安装 PM2
npm install -g pm2

# 3. 下载项目
git clone your_repository
cd recipe-system

# 4. 安装依赖
npm install

# 5. 启动服务
pm2 start server.js --name recipe-system
pm2 save
pm2 startup

# 6. 访问系统
# http://your_server_ip:5001
```

### 方法 C: 使用一键部署平台

#### Glitch（免费）
1. 访问: https://glitch.com
2. 创建新项目
3. 上传代码
4. 自动部署

#### CodeSandbox（免费）
1. 访问: https://codesandbox.io
2. 创建 Node.js 项目
3. 上传代码
4. 自动部署

## 💰 成本对比

| 方案 | 价格 | 配置 | 适用场景 |
|-----|------|------|---------|
| Render 免费 | $0/月 | 512MB | 个人测试 |
| Railway | $0-$5/月 | 512MB | 小型项目 |
| 阿里云 | ¥200/月 | 2核4G | 正式使用 |
| 腾讯云 | ¥150/月 | 2核4G | 小团队 |
| Docker 自建 | $0/月 | 取决于服务器 | 开发测试 |

## 🔍 选择建议

### 个人使用
- ✅ **推荐**: Render 免费
- ✅ 备选: Glitch

### 小团队
- ✅ **推荐**: 腾讯云轻量服务器
- ✅ 备选: Railway

### 企业使用
- ✅ **推荐**: 阿里云 ECS
- ✅ 备选: 阿里云轻量应用服务器

### 开发测试
- ✅ **推荐**: Docker 本地部署
- ✅ 备选: CodeSandbox

## 🆘 常见问题

### Q1: 最便宜的方案？
A: Render 免费套餐，但有限制（512MB 内存）。

### Q2: 最快的部署方式？
A: 使用自动化脚本，5分钟内完成。

### Q3: 需要域名吗？
A: 不需要，可以直接使用 IP 地址访问。

### Q4: 需要 SSL 证书吗？
A: 推荐，大多数免费云服务自动提供。

### Q5: 数据会丢失吗？
A: 建议定期备份数据文件（data/db.json）。

## 📞 获取帮助

- **Render 文档**: https://render.com/docs
- **Railway 文档**: https://docs.railway.app
- **Docker 文档**: https://docs.docker.com

---

**选择最适合您的方案，开始部署吧！** 🚀
