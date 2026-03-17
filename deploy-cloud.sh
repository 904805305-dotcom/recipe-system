#!/bin/bash

# 配方管理系统 - 云服务器自动化部署脚本
# 适用系统: Ubuntu 20.04+ / Debian 10+

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查是否为 root 用户
check_root() {
    if [ "$EUID" -ne 0 ]; then
        log_error "请使用 root 用户运行此脚本"
        exit 1
    fi
}

# 更新系统
update_system() {
    log_info "更新系统..."
    apt update && apt upgrade -y
}

# 安装 Node.js
install_nodejs() {
    log_info "安装 Node.js..."

    if ! command -v node &> /dev/null; then
        curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
        export NVM_DIR="$HOME/.nvm"
        [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
        nvm install 18
        nvm use 18
        nvm alias default 18

        # 添加到 bashrc
        echo 'export NVM_DIR="$HOME/.nvm"' >> ~/.bashrc
        echo '[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"' >> ~/.bashrc

        log_info "Node.js 安装完成: $(node -v)"
    else
        log_info "Node.js 已安装: $(node -v)"
    fi
}

# 安装 PM2
install_pm2() {
    log_info "安装 PM2..."

    if ! command -v pm2 &> /dev/null; then
        npm install -g pm2
        log_info "PM2 安装完成: $(pm2 -v)"
    else
        log_info "PM2 已安装: $(pm2 -v)"
    fi
}

# 安装 Nginx
install_nginx() {
    log_info "安装 Nginx..."

    if ! command -v nginx &> /dev/null; then
        apt install -y nginx
        systemctl start nginx
        systemctl enable nginx
        log_info "Nginx 安装完成"
    else
        log_info "Nginx 已安装"
    fi
}

# 创建项目目录
create_project() {
    log_info "创建项目目录..."

    PROJECT_DIR="/root/recipe-system"
    mkdir -p "$PROJECT_DIR"
    mkdir -p "$PROJECT_DIR/data"
    mkdir -p "$PROJECT_DIR/public"
    mkdir -p "$PROJECT_DIR/uploads"

    cd "$PROJECT_DIR"

    log_info "项目目录创建完成: $PROJECT_DIR"
}

# 创建 package.json
create_package_json() {
    log_info "创建 package.json..."

    cat > package.json << 'EOF'
{
  "name": "recipe-management-system",
  "version": "1.0.0",
  "description": "水产研发配方管理系统",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "node server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "lowdb": "^7.0.1",
    "multer": "^1.4.5-lts.1",
    "xlsx": "^0.18.5"
  }
}
EOF
}

# 创建服务器文件
create_server_file() {
    log_info "创建服务器文件..."

    cat > server.js << 'EOF'
const express = require('express');
const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 5001;

// 中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 数据库初始化
let db;
async function initDatabase() {
    const DB_PATH = path.join(__dirname, 'data/db.json');

    // 确保数据目录存在
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });

    try {
        await fs.access(DB_PATH);
    } catch {
        // 文件不存在，创建初始数据
        await fs.writeFile(DB_PATH, JSON.stringify({
            recipes: [],
            ingredients: [
                { id: 1, name: '鱼糜', category: '主料', unit: 'g', cost_per_unit: 0.0155, supplier: 'XX供应商', status: '正常' },
                { id: 2, name: '淀粉', category: '辅料', unit: 'g', cost_per_unit: 0.0023, supplier: 'XX供应商', status: '正常' },
                { id: 3, name: '食盐', category: '调味料', unit: 'g', cost_per_unit: 0.0001, supplier: 'XX供应商', status: '正常' },
                { id: 4, name: '料酒', category: '调味料', unit: 'ml', cost_per_unit: 0.0005, supplier: 'XX供应商', status: '正常' },
                { id: 5, name: '鸡蛋', category: '辅料', unit: '个', cost_per_unit: 0.01, supplier: 'XX供应商', status: '正常' },
                { id: 6, name: '裹粉', category: '辅料', unit: 'g', cost_per_unit: 0.003, supplier: 'XX供应商', status: '正常' },
                { id: 7, name: '蟹味素', category: '调味料', unit: 'g', cost_per_unit: 0.01, supplier: 'XX供应商', status: '正常' },
                { id: 8, name: '植物油', category: '辅料', unit: 'ml', cost_per_unit: 0.0003, supplier: 'XX供应商', status: '正常' }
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
    console.log(`📦 已加载 ${db.data.ingredients.length} 种原料`);
    console.log(`📝 已加载 ${db.data.recipes.length} 个配方`);
}

// API 路由

// 获取所有配方
app.get('/api/recipes', async (req, res) => {
    try {
        await db.read();
        const { category, status, search } = req.query;
        let recipes = db.data.recipes || [];

        if (category) recipes = recipes.filter(r => r.category === category);
        if (status) recipes = recipes.filter(r => r.status === status);
        if (search) {
            const searchLower = search.toLowerCase();
            recipes = recipes.filter(r =>
                r.name.toLowerCase().includes(searchLower) ||
                (r.notes && r.notes.toLowerCase().includes(searchLower))
            );
        }

        recipes.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        res.json(recipes);
    } catch (e) {
        console.error('获取配方失败:', e);
        res.status(500).json({ error: e.message });
    }
});

// 创建配方
app.post('/api/recipes', async (req, res) => {
    try {
        const { name, category, status, notes, tags, ingredients, process } = req.body;

        if (!name || !category) {
            return res.status(400).json({ error: '配方名称和分类为必填项' });
        }

        const newRecipe = {
            id: Date.now(),
            name,
            category,
            status: status || '草稿',
            notes: notes || null,
            tags: tags || [],
            ingredients: ingredients || [],
            process: process || [],
            created_by: 'admin',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        await db.read();
        db.data.recipes.push(newRecipe);
        await db.write();

        // 保存版本
        db.data.versions.push({
            id: Date.now(),
            recipe_id: newRecipe.id,
            version: 'v1.0.0',
            changes: '创建配方',
            changed_by: 'admin',
            changed_at: new Date().toISOString()
        });
        await db.write();

        res.status(201).json({ id: newRecipe.id, message: '配方创建成功' });
    } catch (e) {
        console.error('创建配方失败:', e);
        res.status(500).json({ error: e.message });
    }
});

// 获取原料列表
app.get('/api/ingredients', async (req, res) => {
    try {
        await db.read();
        res.json(db.data.ingredients || []);
    } catch (e) {
        console.error('获取原料失败:', e);
        res.status(500).json({ error: e.message });
    }
});

// 健康检查
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 启动服务
async function startServer() {
    await initDatabase();

    app.listen(PORT, '0.0.0.0', () => {
        console.log('🚀 配方管理系统已启动');
        console.log(`📝 访问地址: http://localhost:${PORT}`);
        console.log(`🔧 API 地址: http://localhost:${PORT}/api`);
        console.log(`❤️  健康检查: http://localhost:${PORT}/health`);
    });
}

startServer();
EOF

    log_info "服务器文件创建完成"
}

# 创建前端界面
create_frontend() {
    log_info "创建前端界面..."

    cat > public/index.html << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>水产研发配方管理系统</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; background: #f5f7fa; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 12px; margin-bottom: 30px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .header h1 { font-size: 32px; margin-bottom: 10px; }
        .card { background: white; padding: 24px; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .btn { padding: 12px 24px; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 500; transition: all 0.3s; }
        .btn-primary { background: #667eea; color: white; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(102,126,234,0.4); }
        .recipe-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
        .recipe-card { background: white; padding: 24px; border-radius: 12px; border: 2px solid #e0e0e0; transition: all 0.3s; cursor: pointer; }
        .recipe-card:hover { border-color: #667eea; transform: translateY(-4px); box-shadow: 0 8px 20px rgba(0,0,0,0.1); }
        .recipe-card h3 { color: #333; margin-bottom: 12px; font-size: 18px; }
        .badge { display: inline-block; padding: 5px 12px; border-radius: 20px; background: #e7f3ff; color: #0066cc; font-size: 12px; margin-right: 6px; }
        .stats { display: flex; gap: 20px; flex-wrap: wrap; }
        .stat-item { padding: 15px 20px; background: #f8f9fa; border-radius: 8px; }
        .stat-value { font-size: 24px; font-weight: bold; color: #667eea; }
        .stat-label { color: #666; font-size: 14px; margin-top: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🐟 水产研发配方管理系统</h1>
            <p>管理调理腌制、裹粉、预炸、鱼糜制品等水产产品配方</p>
        </div>

        <div class="card">
            <div class="stats">
                <div class="stat-item">
                    <div class="stat-value" id="totalRecipes">0</div>
                    <div class="stat-label">配方总数</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value" id="totalIngredients">0</div>
                    <div class="stat-label">原料种类</div>
                </div>
            </div>
            <div style="margin-top: 20px;">
                <button class="btn btn-primary" onclick="loadRecipes()">🔄 刷新列表</button>
            </div>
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
                alert('加载配方失败，请检查网络连接');
            }
        }

        function displayRecipes(recipes) {
            const container = document.getElementById('recipeList');
            document.getElementById('totalRecipes').textContent = recipes.length;

            if (recipes.length === 0) {
                container.innerHTML = '<div style="text-align: center; padding: 40px; color: #999;">暂无配方数据</div>';
                return;
            }

            container.innerHTML = recipes.map(recipe => `
                <div class="recipe-card" onclick="alert('配方 ID: ${recipe.id}\\n名称: ${recipe.name}\\n分类: ${recipe.category}\\n原料数量: ${recipe.ingredients?.length || 0}')">
                    <h3>${recipe.name}</h3>
                    <div style="margin: 12px 0;">
                        <span class="badge">${recipe.category}</span>
                        <span class="badge">${recipe.status}</span>
                    </div>
                    <p style="color: #666; font-size: 14px;">原料数量: ${recipe.ingredients?.length || 0}</p>
                    <p style="color: #666; font-size: 14px;">工艺步骤: ${recipe.process?.length || 0}</p>
                    ${recipe.notes ? `<p style="color: #666; font-size: 13px; margin-top: 8px;">${recipe.notes}</p>` : ''}
                </div>
            `).join('');
        }

        // 加载原料统计
        async function loadStats() {
            try {
                const response = await fetch('/api/ingredients');
                const ingredients = await response.json();
                document.getElementById('totalIngredients').textContent = ingredients.length;
            } catch (error) {
                console.error('加载原料统计失败:', error);
            }
        }

        // 初始化
        loadRecipes();
        loadStats();
    </script>
</body>
</html>
EOF

    log_info "前端界面创建完成"
}

# 安装依赖
install_dependencies() {
    log_info "安装项目依赖..."

    cd /root/recipe-system
    npm install

    log_info "依赖安装完成"
}

# 配置 Nginx
configure_nginx() {
    log_info "配置 Nginx..."

    # 获取服务器 IP
    SERVER_IP=$(hostname -I | awk '{print $1}')

    cat > /etc/nginx/sites-available/recipe-system << EOF
server {
    listen 80;
    server_name $SERVER_IP;

    location / {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }

    location /api {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }
}
EOF

    # 启用配置
    ln -sf /etc/nginx/sites-available/recipe-system /etc/nginx/sites-enabled/

    # 删除默认配置
    rm -f /etc/nginx/sites-enabled/default

    # 测试配置
    nginx -t

    # 重启 Nginx
    systemctl restart nginx

    log_info "Nginx 配置完成"
}

# 使用 PM2 启动服务
start_service() {
    log_info "使用 PM2 启动服务..."

    cd /root/recipe-system
    pm2 delete recipe-system 2>/dev/null || true
    pm2 start server.js --name recipe-system

    # 保存 PM2 配置
    pm2 save

    # 设置开机自启
    pm2 startup systemd -u root --hp /root 2>/dev/null || true

    log_info "服务启动完成"
}

# 配置防火墙
configure_firewall() {
    log_info "配置防火墙..."

    # 安装 UFW
    if ! command -v ufw &> /dev/null; then
        apt install -y ufw
    fi

    # 配置规则
    ufw allow 22/tcp
    ufw allow 80/tcp
    ufw allow 443/tcp

    # 启用防火墙
    echo "y" | ufw enable

    log_info "防火墙配置完成"
}

# 显示访问信息
show_access_info() {
    SERVER_IP=$(hostname -I | awk '{print $1}')

    echo ""
    echo "========================================"
    echo "🎉 部署完成！"
    echo "========================================"
    echo ""
    echo "访问地址:"
    echo "  http://$SERVER_IP"
    echo ""
    echo "API 地址:"
    echo "  http://$SERVER_IP/api/recipes"
    echo "  http://$SERVER_IP/api/ingredients"
    echo ""
    echo "健康检查:"
    echo "  http://$SERVER_IP/health"
    echo ""
    echo "常用命令:"
    echo "  查看服务状态: pm2 status"
    echo "  查看日志: pm2 logs recipe-system"
    echo "  重启服务: pm2 restart recipe-system"
    echo "  查看 Nginx 日志: tail -f /var/log/nginx/access.log"
    echo ""
    echo "========================================"
}

# 主函数
main() {
    log_info "开始部署配方管理系统..."

    check_root
    update_system
    install_nodejs
    install_pm2
    install_nginx
    create_project
    create_package_json
    create_server_file
    create_frontend
    install_dependencies
    configure_nginx
    start_service
    configure_firewall

    show_access_info

    log_info "部署完成！"
}

# 运行主函数
main
