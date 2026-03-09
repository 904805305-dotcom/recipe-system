# 深海水产品监控系统

## 📋 功能概述

自动监控盒马、山姆、叮咚等平台的深海水产品信息，包括：
- 鳕鱼预制菜
- 虾预制菜
- 三文鱼预制菜
- 油炸虾
- 油炸鳕鱼
- 空气炸水产品

每天上午 10:00 自动采集产品信息（图片、规格、价格、介绍）并发送到飞书。

## 🚀 快速开始

### 1. 配置飞书 Webhook（必需）

运行配置脚本：

```bash
bash /workspace/projects/scripts/setup-feishu-webhook.sh
```

按照提示输入飞书 Webhook URL。

**获取 Webhook URL 步骤：**
1. 打开飞书客户端
2. 进入要接收消息的群聊
3. 点击群组设置 → 群机器人 → 添加机器人
4. 选择「自定义机器人」
5. 输入名称（如：海鲜监控助手）
6. 安全设置 → 自定义关键词，添加「监控」
7. 复制 Webhook URL

### 2. 启动监控系统

如果还没有启动，运行：

```bash
pm2 start /workspace/projects/ecosystem.config.js
```

### 3. 查看监控状态

```bash
pm2 list
```

### 4. 查看监控日志

```bash
pm2 logs seafood-monitor
```

## 📊 监控结果

监控结果会：
- ✅ 自动发送到配置的飞书群聊
- ✅ 保存到日志文件：`/workspace/projects/workspace/monitor-logs/seafood-YYYY-MM-DD.json`

### 消息格式示例

```
🦞 **深海水产品监控日报**

📅 日期：2026/3/9
⏰ 采集时间：10:00:00
📊 产品总数：18

## 📦 产品列表

### 1. 盒马 鳕鱼预制菜 特惠版
💰 **价格**：¥89.9
📦 **规格**：500g/包
📝 **介绍**：深海捕捞，新鲜速冻，保留原汁原味
🔗 **链接**：https://盒马.com/product/123

...

---
💡 *本报告由 OpenClaw 自动生成*
```

## ⚙️ 配置文件

### 主配置：`/workspace/projects/workspace/monitor-config.json`

```json
{
  "platforms": ["盒马", "山姆", "叮咚"],
  "products": [
    "鳕鱼预制菜",
    "虾预制菜",
    "三文鱼预制菜",
    "油炸虾",
    "油炸鳕鱼",
    "空气炸水产品"
  ]
}
```

### 环境变量：`/workspace/projects/.env`

```bash
FEISHU_WEBHOOK_URL=https://open.feishu.cn/open-apis/bot/v2/hook/xxxxxxxxxxxxx
```

## 🔧 管理命令

### 启动监控
```bash
pm2 start /workspace/projects/ecosystem.config.js
```

### 停止监控
```bash
pm2 stop seafood-monitor
```

### 重启监控
```bash
pm2 restart seafood-monitor
```

### 删除监控
```bash
pm2 delete seafood-monitor
```

### 查看日志
```bash
pm2 logs seafood-monitor
```

### 实时日志
```bash
pm2 logs seafood-monitor --lines 100
```

### 查看 PM2 状态
```bash
pm2 status
```

## 🧪 测试监控

手动运行一次监控（立即执行，不等待定时）：

```bash
node /workspace/projects/scripts/monitor-seafood.js
```

## 📝 注意事项

### 定时任务配置

当前配置为每天 10:00 执行，可以在 `ecosystem.config.js` 中修改：

```javascript
cron_restart: '0 10 * * *'  // 每天 10:00
```

修改后重启：

```bash
pm2 restart seafood-monitor
```

### Cron 表达式说明

- `0 10 * * *` - 每天 10:00
- `0 */6 * * *` - 每 6 小时
- `0 9,18 * * *` - 每天 9:00 和 18:00

### 飞书 Webhook 注意事项

1. 自定义机器人必须设置「安全设置」
2. 消息必须包含设置的关键词（如「监控」）
3. Webhook URL 泄露后建议删除机器人重新创建

## 🔍 故障排查

### 问题：监控未执行

检查 PM2 状态：
```bash
pm2 list
pm2 logs seafood-monitor
```

### 问题：飞书未收到消息

1. 检查 `.env` 文件中 `FEISHU_WEBHOOK_URL` 是否正确
2. 检查飞书机器人安全设置
3. 测试 Webhook：
```bash
curl -X POST "$FEISHU_WEBHOOK_URL" \
  -H 'Content-Type: application/json' \
  -d '{"msg_type":"text","content":{"text":"测试消息"}}'
```

### 问题：PM2 自动重启

查看错误日志：
```bash
pm2 logs seafood-monitor --err
```

## 📚 相关文件

| 文件路径 | 说明 |
|---------|------|
| `/workspace/projects/scripts/monitor-seafood.js` | 监控脚本主文件 |
| `/workspace/projects/workspace/monitor-config.json` | 监控配置 |
| `/workspace/projects/.env` | 环境变量（Webhook URL） |
| `/workspace/projects/ecosystem.config.js` | PM2 配置 |
| `/workspace/projects/workspace/monitor-logs/` | 监控日志目录 |
| `/workspace/projects/scripts/setup-feishu-webhook.sh` | Webhook 配置脚本 |

## 🆘 获取帮助

如遇到问题：
1. 查看日志：`pm2 logs seafood-monitor`
2. 检查配置：查看相关配置文件
3. 重启服务：`pm2 restart seafood-monitor`
