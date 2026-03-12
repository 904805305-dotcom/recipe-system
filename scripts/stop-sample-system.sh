#!/bin/bash
# 样品需求管理系统停止脚本

echo "======================================"
echo "  停止样品需求管理系统"
echo "======================================"
echo ""

# 检查服务是否运行
if pgrep -f "node scripts/sample-request-system.js" > /dev/null; then
    echo "🛑 正在停止服务..."
    pkill -f "node scripts/sample-request-system.js"

    # 等待进程结束
    sleep 2

    # 检查是否成功停止
    if pgrep -f "node scripts/sample-request-system.js" > /dev/null; then
        echo "❌ 服务停止失败"
        exit 1
    else
        echo "✅ 服务已成功停止"
    fi
else
    echo "⚠️  服务未运行"
fi

echo ""
echo "======================================"
