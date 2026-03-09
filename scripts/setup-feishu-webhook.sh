#!/bin/bash

# 飞书 Webhook 配置脚本

echo "=========================================="
echo "📱 飞书 Webhook 配置向导"
echo "=========================================="
echo ""
echo "本脚本将帮助你配置飞书 Webhook，"
echo "使深海水产品监控结果能够自动发送到飞书。"
echo ""

# 检查是否已经配置了 Webhook URL
if [ -n "$FEISHU_WEBHOOK_URL" ]; then
    echo "✅ 检测到已配置的飞书 Webhook URL"
    echo "Webhook URL: $FEISHU_WEBHOOK_URL"
    echo ""
    read -p "是否要更新 Webhook URL？(y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "保留现有配置。"
        exit 0
    fi
fi

echo ""
echo "📋 如何获取飞书 Webhook URL："
echo ""
echo "1. 打开飞书客户端"
echo "2. 进入你要接收消息的群聊或私聊"
echo "3. 点击群组设置（右上角「...」）"
echo "4. 选择「群机器人」→「添加机器人」"
echo "5. 选择「自定义机器人」"
echo "6. 输入机器人名称（如：海鲜监控助手）"
echo "7. 选择「安全设置」→「自定义关键词」"
echo "8. 添加关键词：监控"
echo "9. 完成后复制 Webhook URL"
echo ""

read -p "请输入飞书 Webhook URL: " webhook_url

# 验证 URL 格式
if [[ ! $webhook_url =~ ^https://open.feishu.cn/open-apis/bot/v2/hook/ ]]; then
    echo "❌ 错误：URL 格式不正确"
    echo "正确的格式应该类似：https://open.feishu.cn/open-apis/bot/v2/hook/xxxxxxxxxxxxx"
    exit 1
fi

# 保存到环境变量文件
env_file="/workspace/projects/.env"

echo ""
echo "📝 保存配置..."

if [ ! -f "$env_file" ]; then
    touch "$env_file"
fi

# 检查是否已存在 FEISHU_WEBHOOK_URL
if grep -q "FEISHU_WEBHOOK_URL" "$env_file"; then
    # 更新现有的
    sed -i "s|FEISHU_WEBHOOK_URL=.*|FEISHU_WEBHOOK_URL=$webhook_url|" "$env_file"
else
    # 添加新的
    echo "FEISHU_WEBHOOK_URL=$webhook_url" >> "$env_file"
fi

echo "✅ 配置已保存！"
echo ""
echo "📌 Webhook URL: $webhook_url"
echo ""

# 测试 Webhook
read -p "是否要测试发送一条消息到飞书？(y/n) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📤 正在发送测试消息..."
    test_message="🦞 **飞书 Webhook 测试**\n\n✅ 配置成功！\n\n这是一条测试消息，用于验证飞书 Webhook 是否正常工作。\n\n💡 *本消息由海鲜监控系统发送*"

    curl -X POST "$webhook_url" \
        -H 'Content-Type: application/json' \
        -d "{
            \"msg_type\": \"text\",
            \"content\": {
                \"text\": \"$test_message\"
            }
        }" > /dev/null 2>&1

    if [ $? -eq 0 ]; then
        echo "✅ 测试消息发送成功！"
        echo "请检查你的飞书群聊是否收到消息。"
    else
        echo "❌ 测试消息发送失败，请检查 Webhook URL 是否正确。"
    fi
fi

echo ""
echo "=========================================="
echo "🎉 配置完成！"
echo "=========================================="
echo ""
echo "📅 监控时间：每天上午 10:00"
echo "📊 监控内容：盒马、山姆、叮咚的海产品信息"
echo "📱 消息发送：飞书（通过 Webhook）"
echo ""
echo "💡 提示："
echo "- 如需修改配置，请编辑 /workspace/projects/.env 文件"
echo "- 监控日志保存在 /workspace/projects/workspace/monitor-logs/"
echo "- 查看监控状态：pm2 list"
echo "- 查看监控日志：pm2 logs seafood-monitor"
echo ""
