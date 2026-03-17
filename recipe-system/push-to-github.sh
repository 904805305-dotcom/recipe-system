#!/bin/bash

# 配方管理系统 - GitHub 仓库创建和推送脚本

echo "🚀 配方管理系统 - GitHub 仓库推送助手"
echo "=========================================="
echo ""

# 检查是否在项目目录
PROJECT_DIR="/workspace/projects/recipe-system"
if [ ! -d "$PROJECT_DIR" ]; then
    echo "❌ 错误：项目目录不存在：$PROJECT_DIR"
    exit 1
fi

cd "$PROJECT_DIR"
echo "✅ 当前目录：$(pwd)"
echo ""

# 检查 Git 是否已安装
if ! command -v git &> /dev/null; then
    echo "❌ 错误：Git 未安装"
    echo "正在安装 Git..."
    apt update && apt install -y git
fi

echo "✅ Git 版本：$(git --version)"
echo ""

# 检查是否已经是 Git 仓库
if [ -d ".git" ]; then
    echo "ℹ️  当前已经是 Git 仓库"
    read -p "是否重新初始化？(y/n): " reinit
    if [ "$reinit" = "y" ]; then
        rm -rf .git
        git init
    fi
else
    echo "🔧 初始化 Git 仓库..."
    git init
fi

# 创建 .gitignore 文件
echo "📝 创建 .gitignore 文件..."
cat > .gitignore << 'EOF'
# Node modules
node_modules/
npm-debug.log
yarn-error.log

# Environment files
.env
.env.local
.env.*.local

# Data files（保留本地数据，不推送到 GitHub）
data/*.json
uploads/*

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
logs/
*.log

# Temporary files
tmp/
temp/
EOF

echo "✅ .gitignore 文件创建完成"
echo ""

# 添加所有文件
echo "📦 添加文件到 Git..."
git add .

# 提交
echo "💾 提交更改..."
git commit -m "feat: 水产研发配方管理系统 MVP

- 完成配方管理功能
- 支持四大产品分类
- 配方对比和导出功能
- 预置示例配方和原料"

echo ""
echo "=========================================="
echo "✅ Git 仓库准备完成！"
echo "=========================================="
echo ""
echo "📋 接下来的步骤："
echo ""
echo "1. 在 GitHub 上创建新仓库："
echo "   访问：https://github.com/new"
echo "   仓库名称：recipe-system"
echo "   设置为 Public 或 Private"
echo "   不要初始化 README、.gitignore 或 LICENSE"
echo ""
echo "2. 创建完成后，复制仓库 URL"
echo ""
echo "3. 推送到 GitHub"
echo ""
echo "示例命令："
echo "   git remote add origin https://github.com/your-username/recipe-system.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "=========================================="
echo ""

# 询问是否要继续
read -p "您已经创建好 GitHub 仓库了吗？(y/n): " has_repo

if [ "$has_repo" = "y" ]; then
    read -p "请输入 GitHub 仓库 URL（例如：https://github.com/username/recipe-system.git）: " repo_url

    if [ -n "$repo_url" ]; then
        echo ""
        echo "🚀 开始推送到 GitHub..."
        echo ""

        # 添加远程仓库
        if git remote | grep -q origin; then
            git remote remove origin
        fi
        git remote add origin "$repo_url"

        # 重命名分支为 main
        git branch -M main

        # 推送
        echo "正在推送..."
        git push -u origin main

        if [ $? -eq 0 ]; then
            echo ""
            echo "=========================================="
            echo "✅ 推送成功！"
            echo "=========================================="
            echo ""
            echo "🎉 现在您可以："
            echo "   1. 访问您的 GitHub 仓库：$repo_url"
            echo "   2. 回到 Render 平台"
            echo "   3. 点击 'GitHub' 按钮"
            echo "   4. 授权并选择这个仓库"
            echo "   5. 继续部署配置"
            echo ""
        else
            echo ""
            echo "❌ 推送失败，请检查："
            echo "   - 仓库 URL 是否正确"
            echo "   - 是否有 GitHub 访问权限"
            echo "   - 网络连接是否正常"
            echo ""
            echo "您可以手动执行以下命令："
            echo "   git remote add origin $repo_url"
            echo "   git branch -M main"
            echo "   git push -u origin main"
            echo ""
        fi
    else
        echo "❌ 仓库 URL 不能为空"
    fi
else
    echo ""
    echo "📝 请先在 GitHub 上创建仓库，然后重新运行此脚本"
    echo ""
    echo "创建仓库步骤："
    echo "   1. 访问：https://github.com/new"
    echo "   2. 输入仓库名：recipe-system"
    echo "   3. 选择 Public 或 Private"
    echo "   4. 点击 'Create repository'"
    echo "   5. 复制仓库 URL"
    echo "   6. 重新运行此脚本"
    echo ""
fi
