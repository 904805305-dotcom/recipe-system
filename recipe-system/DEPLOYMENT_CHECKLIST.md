# 配方管理系统 - 部署检查清单

## ✅ 部署前检查

### 服务器要求
- [ ] 操作系统: Ubuntu 20.04+ / CentOS 8+
- [ ] 内存: 至少 2GB
- [ ] 磁盘: 至少 20GB
- [ ] 网络: 公网 IP
- [ ] 端口: 80, 443, 22 已开放

### 软件要求
- [ ] Node.js 18+
- [ ] NPM 8+
- [ ] Git
- [ ] Docker（如使用 Docker 部署）
- [ ] Nginx（如使用 Nginx 反向代理）

### 项目文件
- [ ] package.json
- [ ] server.js
- [ ] public/index.html
- [ ] data/ 目录

## 🚀 部署步骤

### 1. 准备工作
```bash
# 更新系统
apt update && apt upgrade -y

# 安装基础软件
apt install -y curl wget git vim

# 安装 Node.js
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18
nvm alias default 18

# 验证安装
node -v
npm -v
```

### 2. 部署项目
```bash
# 克隆项目
git clone your_repository
cd recipe-system

# 安装依赖
npm install

# 创建数据目录
mkdir -p data uploads

# 初始化数据库
# （首次启动会自动创建）

# 启动服务
npm start
```

### 3. 配置服务管理
```bash
# 安装 PM2
npm install -g pm2

# 启动服务
pm2 start server.js --name recipe-system

# 设置开机自启
pm2 save
pm2 startup

# 验证服务
pm2 status
pm2 logs recipe-system
```

### 4. 配置 Nginx（可选）
```bash
# 安装 Nginx
apt install -y nginx

# 配置反向代理
cp nginx.conf /etc/nginx/nginx.conf

# 测试配置
nginx -t

# 启动 Nginx
systemctl start nginx
systemctl enable nginx
```

### 5. 配置防火墙
```bash
# 安装 UFW
apt install -y ufw

# 配置规则
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp

# 启用防火墙
ufw enable
```

## ✅ 部署后验证

### 基本功能检查
```bash
# 1. 检查服务状态
pm2 status

# 2. 检查端口监听
netstat -tlnp | grep 5001

# 3. 检查进程
ps aux | grep node

# 4. 测试 API
curl http://localhost:5001/api/recipes
curl http://localhost:5001/api/ingredients
curl http://localhost:5001/health
```

### 浏览器测试
- [ ] 访问 http://your_server_ip
- [ ] 检查页面是否正常加载
- [ ] 测试创建配方功能
- [ ] 测试查询配方功能
- [ ] 检查 API 是否正常

### 性能检查
```bash
# 检查内存使用
free -h

# 检查磁盘使用
df -h

# 检查 CPU 使用
top

# 检查 Nginx 日志
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

## 🔒 安全检查

### 基础安全
- [ ] 禁用 root SSH 登录
- [ ] 配置防火墙
- [ ] 使用 SSH 密钥认证
- [ ] 定期更新系统

### SSL 证书（推荐）
```bash
# 安装 Certbot
apt install -y certbot python3-certbot-nginx

# 获取证书
certbot --nginx -d your-domain.com

# 自动续期
certbot renew --dry-run
```

### 数据备份
```bash
# 创建备份脚本
cat > /root/backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/root/backups"
mkdir -p $BACKUP_DIR

# 备份数据
tar -czf $BACKUP_DIR/recipe_system_$DATE.tar.gz /root/recipe-system/data

# 删除 7 天前的备份
find $BACKUP_DIR -name "recipe_system_*.tar.gz" -mtime +7 -delete

echo "备份完成: recipe_system_$DATE.tar.gz"
EOF

chmod +x /root/backup.sh

# 添加定时任务
crontab -e
# 添加: 0 2 * * * /root/backup.sh
```

## 📊 监控设置

### PM2 监控
```bash
# 实时监控
pm2 monit

# 查看详细信息
pm2 show recipe-system

# 查看日志
pm2 logs recipe-system

# 日志轮转
pm2 install pm2-logrotate
```

### 系统监控
```bash
# 安装监控工具
apt install -y htop iotop

# 查看系统资源
htop

# 查看磁盘 I/O
iotop
```

## 🆘 故障排查

### 服务无法启动
```bash
# 查看 PM2 日志
pm2 logs recipe-system --err

# 查看系统日志
journalctl -xe

# 检查端口占用
netstat -tlnp | grep 5001
```

### API 无法访问
```bash
# 测试本地访问
curl http://localhost:5001/api/recipes

# 测试远程访问
curl http://your_server_ip/api/recipes

# 检查防火墙
ufw status

# 检查 Nginx 配置
nginx -t
systemctl status nginx
```

### 数据库错误
```bash
# 检查数据文件
ls -la data/

# 检查文件权限
chmod -R 644 data/
chown -R root:root data/

# 查看数据内容
cat data/db.json
```

## 📝 维护计划

### 日常维护
- [ ] 每日检查服务状态
- [ ] 监控系统资源使用
- [ ] 查看错误日志

### 每周维护
- [ ] 检查备份是否成功
- [ ] 更新系统安全补丁
- [ ] 清理日志文件

### 每月维护
- [ ] 全面系统更新
- [ ] 检查磁盘空间
- [ ] 性能优化

### 季度维护
- [ ] 安全审计
- [ ] 灾难恢复演练
- [ ] 系统升级

## 📞 获取帮助

- **PM2 文档**: https://pm2.keymetrics.io/docs/
- **Nginx 文档**: https://nginx.org/en/docs/
- **Node.js 文档**: https://nodejs.org/docs/

## ✨ 部署成功标志

- [ ] 服务正常运行
- [ ] 可以通过浏览器访问
- [ ] API 功能正常
- [ ] 数据持久化正常
- [ ] 日志正常记录
- [ ] 监控正常工作
- [ ] 备份正常运行

---

**完成以上检查，恭喜您部署成功！** 🎉
