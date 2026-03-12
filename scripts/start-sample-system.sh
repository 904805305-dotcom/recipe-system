#!/bin/bash
# 样品需求管理系统启动脚本

echo "======================================"
echo "  样品需求管理系统"
echo "======================================"
echo ""

# 检查服务是否已运行
if pgrep -f "node scripts/sample-request-system.js" > /dev/null; then
    echo "⚠️  服务已在运行中"
    echo ""
    echo "📝 填写页面: http://localhost:5001"
    echo "🔧 管理后台: http://localhost:5001/admin"
    echo ""
    exit 0
fi

# 启动服务
echo "🚀 正在启动样品需求管理系统..."
echo ""

cd /workspace/projects
nohup node scripts/sample-request-system.js > /tmp/sample-request-system.log 2>&1 &

# 等待服务启动
sleep 3

# 检查服务是否启动成功
if pgrep -f "node scripts/sample-request-system.js" > /dev/null; then
    echo "✅ 服务启动成功！"
    echo ""
    echo "📝 销售填写页面: http://localhost:5001"
    echo "🔧 研发管理后台: http://localhost:5001/admin"
    echo ""
    echo "📱 飞书通知已启用"
    echo ""
    echo "📄 日志文件: /tmp/sample-request-system.log"
    echo ""
    echo "🔍 查看日志: tail -f /tmp/sample-request-system.log"
else
    echo "❌ 服务启动失败"
    echo ""
    echo "查看错误日志:"
    echo "tail -20 /tmp/sample-request-system.log"
    exit 1
fi

echo "======================================"
