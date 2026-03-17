# 配方管理系统 - 云服务器部署指南

## 🚀 部署方案

### 方案选择

#### 方案 A：阿里云（推荐国内使用）
- **优势**: 国内访问速度快，稳定性好
- **成本**: 最低配置约 ¥200/月
- **推荐配置**: 2核4G，40GB SSD

#### 方案 B：腾讯云
- **优势**: 价格亲民，生态完善
- **成本**: 最低配置约 ¥150/月
- **推荐配置**: 2核4G，40GB SSD

#### 方案 C：华为云
- **优势**: 企业级服务，安全性高
- **成本**: 最低配置约 ¥180/月
- **推荐配置**: 2核4G，40GB SSD

## 📋 部署前准备

### 1. 云服务器配置要求

#### 最小配置
- **CPU**: 1核
- **内存**: 2GB
- **磁盘**: 40GB SSD
- **带宽**: 1Mbps
- **操作系统**: Ubuntu 20.04 LTS / CentOS 8

#### 推荐配置
- **CPU**: 2核
- **内存**: 4GB
- **磁盘**: 40GB SSD
- **带宽**: 3Mbps
- **操作系统**: Ubuntu 22.04 LTS

### 2. 域名（可选）
- 购买域名：阿里云、腾讯云、GoDaddy 等
- 配置 DNS 解析到云服务器 IP
- 申请 SSL 证书（推荐）

### 3. 安全组配置
需要开放的端口：
- **SSH**: 22（限制特定 IP）
- **HTTP**: 80
- **HTTPS**: 443
- **自定义端口**: 5001（应用端口）

## 🔧 部署步骤

### Step 1: 购买云服务器

#### 阿里云购买步骤
1. 登录阿里云控制台
2. 选择"云服务器 ECS"
3. 选择配置：
   - 实例规格：2核4G
   - 镜像：Ubuntu 22.04 LTS
   - 存储：40GB SSD
4. 设置安全组规则
5. 购买并等待实例启动

### Step 2: 连接云服务器

```bash
# 使用 SSH 连接
ssh root@your_server_ip

# 或使用密钥
ssh -i your_key.pem root@your_server_ip
```

### Step 3: 安装必要软件

```bash
# 更新系统
apt update && apt upgrade -y

# 安装 Node.js（使用 NVM）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18
nvm alias default 18

# 安装 PM2（进程管理）
npm install -g pm2

# 安装 Git（如果需要）
apt install -y git

# 安装 Nginx（反向代理）
apt install -y nginx

# 安装 PM2 开机自启
pm2 startup
```

### Step 4: 上传项目文件

#### 方法 A：使用 SCP 上传
```bash
# 在本地执行
scp -r /workspace/projects/* root@your_server_ip:/root/projects/
```

#### 方法 B：使用 Git 克隆
```bash
# 如果项目在 Git 仓库
git clone your_repository_url /root/projects
```

#### 方法 C：创建部署脚本
在云服务器上创建 `deploy.sh`:
```bash
#!/bin/bash
# 创建项目目录
mkdir -p /root/projects/recipe-system
cd /root/projects/recipe-system

# 创建 package.json
cat > package.json << EOF
{
  "name": "recipe-management-system",
  "version": "1.0.0",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "lowdb": "^7.0.1",
    "multer": "^1.4.5-lts.1",
    "xlsx": "^0.18.5"
  }
}
EOF

# 安装依赖
npm install

# 创建服务器文件
cat > server.js << 'SERVEREOF'
const express = require('express');
const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = 5001;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 数据库初始化
let db;
async function initDatabase() {
    const DB_PATH = path.join(__dirname, 'data/db.json');
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });

    try {
        await fs.access(DB_PATH);
    } catch {
        await fs.writeFile(DB_PATH, JSON.stringify({
            recipes: [],
            ingredients: [
                { id: 1, name: '鱼糜', category: '主料', unit: 'g', cost_per_unit: 0.0155 },
                { id: 2, name: '淀粉', category: '辅料', unit: 'g', cost_per_unit: 0.0023 },
                { id: 3, name: '食盐', category: '调味料', unit: 'g', cost_per_unit: 0.0001 }
            ],
            versions: []
        }, null, 2));
    }

    const adapter = new JSONFile(DB_PATH);
    db = new Low(adapter, { recipes: [], ingredients: [], versions: [] });
    await db.read();

    if (!db.data.recipes) db.data.recipes = [];
    if (!db.data.ingredients) db.data.ingredients = [];
    if (!db.data.versions) db.data.versions = [];

    await db.write();
    console.log('✅ 数据库初始化完成');
}

// API 路由
app.get('/api/recipes', async (req, res) => {
    try {
        await db.read();
        res.json(db.data.recipes || []);
    } catch (e) {
        res.json([]);
    }
});

app.get('/api/ingredients', async (req, res) => {
    try {
        await db.read();
        res.json(db.data.ingredients || []);
    } catch (e) {
        res.json([]);
    }
});

// 创建配方
app.post('/api/recipes', async (req, res) => {
    try {
        const { name, category, ingredients, process } = req.body;
        const newRecipe = {
            id: Date.now(),
            name,
            category,
            ingredients: ingredients || [],
            process: process || [],
            status: '已发布',
            created_at: new Date().toISOString()
        };
        await db.read();
        db.data.recipes.push(newRecipe);
        await db.write();
        res.json({ id: newRecipe.id, message: '配方创建成功' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// 启动服务
async function startServer() {
    await initDatabase();
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 配方管理系统已启动`);
        console.log(`📝 访问地址: http://your_server_ip:${PORT}`);
    });
}

startServer();
SERVEREOF

echo "✅ 服务器文件创建完成"
```

### Step 5: 创建前端界面

```bash
# 创建前端文件
mkdir -p /root/projects/recipe-system/public
cd /root/projects/recipe-system/public

# 创建 index.html（简化版）
cat > index.html << 'HTMLEOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>水产研发配方管理系统</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 20px; }
        .card { background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
        .btn { padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; margin-right: 10px; }
        .btn-primary { background: #667eea; color: white; }
        .recipe-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
        .recipe-card { background: white; padding: 20px; border-radius: 10px; border: 1px solid #ddd; }
        .recipe-card h3 { margin-bottom: 10px; }
        .badge { display: inline-block; padding: 5px 10px; border-radius: 20px; background: #e7f3ff; color: #0066cc; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🐟 水产研发配方管理系统</h1>
            <p>管理调理腌制、裹粉、预炸、鱼糜制品等水产产品配方</p>
        </div>
        <div class="card">
            <button class="btn btn-primary" onclick="location.reload()">🔄 刷新列表</button>
            <span id="stats" style="margin-left: 20px;"></span>
        </div>
        <div id="recipeList" class="recipe-grid"></div>
    </div>
    <script>
        async function loadRecipes() {
            try {
                const response = await fetch('/api/recipes');
                const recipes = await response.json();
                displayRecipes(recipes);
            } catch (error) {
                console.error('加载配方失败:', error);
            }
        }

        function displayRecipes(recipes) {
            const container = document.getElementById('recipeList');
            document.getElementById('stats').textContent = `共 ${recipes.length} 个配方`;

            container.innerHTML = recipes.map(recipe => `
                <div class="recipe-card">
                    <h3>${recipe.name}</h3>
                    <div style="margin: 10px 0;">
                        <span class="badge">${recipe.category}</span>
                        <span class="badge">${recipe.status}</span>
                    </div>
                    <p style="color: #666; font-size: 14px;">原料数量: ${recipe.ingredients?.length || 0}</p>
                    <p style="color: #666; font-size: 14px;">工艺步骤: ${recipe.process?.length || 0}</p>
                </div>
            `).join('');
        }

        loadRecipes();
    </script>
</body>
</html>
HTMLEOF

echo "✅ 前端界面创建完成"
```

### Step 6: 使用 PM2 启动服务

```bash
# 启动服务
pm2 start server.js --name recipe-system

# 查看服务状态
pm2 status

# 查看日志
pm2 logs recipe-system

# 设置开机自启
pm2 save
pm2 startup
```

### Step 7: 配置 Nginx 反向代理

```bash
# 创建 Nginx 配置
cat > /etc/nginx/sites-available/recipe-system << 'NGINXEOF'
server {
    listen 80;
    server_name your_domain_or_ip;

    location / {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /api {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
NGINXEOF

# 启用配置
ln -s /etc/nginx/sites-available/recipe-system /etc/nginx/sites-enabled/

# 删除默认配置
rm /etc/nginx/sites-enabled/default

# 测试配置
nginx -t

# 重启 Nginx
systemctl restart nginx
```

### Step 8: 配置 SSL 证书（可选）

```bash
# 安装 Certbot
apt install -y certbot python3-certbot-nginx

# 获取证书
certbot --nginx -d your_domain.com

# 自动续期
certbot renew --dry-run
```

### Step 9: 测试访问

```bash
# 测试 API
curl http://your_server_ip/api/recipes

# 测试前端
curl http://your_server_ip/

# 在浏览器访问
http://your_server_ip
```

## 🔒 安全配置

### 1. 配置防火墙

```bash
# 安装 UFW
apt install -y ufw

# 允许 SSH
ufw allow 22

# 允许 HTTP
ufw allow 80

# 允许 HTTPS
ufw allow 443

# 启用防火墙
ufw enable

# 查看状态
ufw status
```

### 2. 禁用 root 登录

```bash
# 创建普通用户
adduser deploy
usermod -aG sudo deploy

# 配置 SSH
nano /etc/ssh/sshd_config

# 修改以下配置
PermitRootLogin no
PasswordAuthentication no

# 重启 SSH
systemctl restart sshd
```

## 📊 监控和维护

### PM2 监控

```bash
# 查看实时监控
pm2 monit

# 查看详细信息
pm2 show recipe-system

# 重启服务
pm2 restart recipe-system

# 停止服务
pm2 stop recipe-system

# 删除服务
pm2 delete recipe-system
```

### 日志管理

```bash
# 查看日志
pm2 logs recipe-system

# 清理日志
pm2 flush

# 日志轮转
pm2 install pm2-logrotate
```

### 数据备份

```bash
# 创建备份脚本
cat > /root/backup.sh << 'BACKUPEOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/root/backups"
DATA_DIR="/root/projects/recipe-system/data"

mkdir -p $BACKUP_DIR

# 备份数据
tar -czf $BACKUP_DIR/recipe_system_$DATE.tar.gz $DATA_DIR

# 删除 7 天前的备份
find $BACKUP_DIR -name "recipe_system_*.tar.gz" -mtime +7 -delete

echo "✅ 备份完成: recipe_system_$DATE.tar.gz"
BACKUPEOF

# 添加执行权限
chmod +x /root/backup.sh

# 添加到定时任务
(crontab -l 2>/dev/null; echo "0 2 * * * /root/backup.sh") | crontab -
```

## 💰 成本估算

### 云服务器成本（月度）

| 配置 | 阿里云 | 腾讯云 | 华为云 |
|-----|-------|-------|-------|
| 1核2G | ¥100 | ¥80 | ¥90 |
| 2核4G | ¥200 | ¥150 | ¥180 |
| 4核8G | ¥400 | ¥350 | ¥380 |

### 额外成本
- **域名**: ¥50-100/年
- **SSL 证书**: 免费（Let's Encrypt）
- **流量费**: 按实际使用计费

## 🆘 故障排查

### 常见问题

#### 1. 无法访问网站
```bash
# 检查服务状态
pm2 status

# 检查 Nginx 状态
systemctl status nginx

# 检查端口
netstat -tlnp | grep 80
```

#### 2. PM2 服务崩溃
```bash
# 查看错误日志
pm2 logs recipe-system --err

# 重启服务
pm2 restart recipe-system

# 查看内存使用
pm2 monit
```

#### 3. 数据库错误
```bash
# 检查数据文件
ls -la /root/projects/recipe-system/data/

# 修复权限
chown -R deploy:deploy /root/projects/recipe-system/
```

## 📞 技术支持

如有问题，请检查：
1. PM2 日志：`pm2 logs`
2. Nginx 日志：`tail -f /var/log/nginx/error.log`
3. 系统日志：`journalctl -xe`

---

**部署完成后，您将拥有一个可从互联网访问的配方管理系统！** 🎉
