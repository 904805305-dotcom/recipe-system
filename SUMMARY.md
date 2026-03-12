# 样品需求管理系统 - 项目摘要

## 项目概述
基于 OpenClaw 的个人 AI 助手系统，集成了飞书消息渠道、自动化监控脚本和样品需求管理系统。

## 技术栈
- Node.js 24
- OpenClaw (Gateway)
- PM2 (进程管理)
- Express (Web框架)
- 飞书 Webhook API

## 核心功能

### 1. 飞书消息渠道
- **状态**: ✅ 已配置完成
- **功能**: 接收和发送飞书消息
- **消息格式**: 富文本（Post）格式，使用 Markdown 表格展示信息
- **配置位置**: `/workspace/projects/openclaw.json`

### 2. 自动化监控脚本
- **状态**: ✅ 已配置完成
- **监控范围**: 水产、零售、餐饮行业的新品动态
- **运行方式**: 使用 PM2 管理，每天 10:00 自动运行
- **配置文件**: `/workspace/projects/scripts/industry-monitor.js`
- **PM2配置**: `/workspace/projects/ecosystem.config.js`

### 3. 样品需求管理系统
- **状态**: ✅ 已完成
- **功能**:
  - 提交样品需求
  - 查询需求状态
  - 管理需求记录
  - 移动端和 PC 端适配
- **访问地址**: http://9.128.213.66:5001
- **数据存储**: JSON 文件存储
- **主要文件**:
  - `/workspace/projects/scripts/sample-request-system.js` (服务端)
  - `/workspace/projects/public/index.html` (前端界面)

### 4. H5 智能助手界面
- **状态**: ✅ 已完成
- **功能**:
  - 聊天式交互界面
  - 快捷操作按钮（提交需求、查询状态、使用帮助）
  - 自然语言交互
  - 移动端优化设计
- **访问地址**: http://9.128.213.66:5001/bot
- **主要文件**:
  - `/workspace/projects/public/bot.html` (智能助手界面)
  - `/workspace/projects/scripts/sample-request-system.js` (服务端，包含 /bot 路由)

## 关键决策

### 消息格式选择
- **问题**: 飞书卡片消息报错 "card contains images but no imagekey is passed"
- **解决方案**: 改用富文本（Post）格式，使用 Markdown 表格展示信息

### 监控范围扩展
- **原始范围**: 预制菜行业
- **当前范围**: 水产、零售、餐饮行业
- **原因**: 用户需要更广泛的市场监控

### 进程管理
- **选择**: PM2
- **原因**: 确保监控脚本稳定运行，支持定时任务和自动重启

### 智能助手界面
- **需求**: 在微信中打开的 H5 界面
- **实现**: 创建智能助手界面，支持聊天式交互
- **限制**: 由于内网地址限制，微信扫码可能无法访问，建议使用浏览器打开

## 目录结构
```
/workspace/projects/
├── openclaw.json                  # OpenClaw 主配置文件
├── ecosystem.config.js            # PM2 进程管理配置
├── data/
│   ├── sample-requests.json       # 样品需求数据
│   └── monitor-config.json        # 监控配置
├── scripts/
│   ├── sample-request-system.js   # 样品需求管理系统服务
│   ├── industry-monitor.js        # 行业监控脚本
│   ├── generate_qr.py             # 二维码生成脚本
│   └── generate_bot_qr.py         # 智能助手二维码生成脚本
└── public/
    ├── index.html                 # 系统首页
    ├── bot.html                   # 智能助手界面
    ├── qr-code.png                # 系统二维码
    ├── bot-qr-code.png            # 智能助手二维码
    └── share-poster.png           # 分享海报
```

## 访问地址

### 系统首页
- **地址**: http://9.128.213.66:5001
- **功能**: 样品需求管理系统主界面

### 智能助手
- **地址**: http://9.128.213.66:5001/bot
- **功能**: H5 智能助手界面，支持聊天式交互
- **注意**: 请在浏览器中打开，微信扫码可能无法访问

## 常用命令

### 服务管理
```bash
# 启动样品需求管理系统
node /workspace/projects/scripts/sample-request-system.js

# 启动监控脚本
pm2 start /workspace/projects/ecosystem.config.js

# 查看服务状态
pm2 status

# 停止服务
pm2 stop all

# 重启服务
pm2 restart all
```

### OpenClaw 管理
```bash
# 查看 OpenClaw 状态
openclaw status --all

# 重启 Gateway
sh /workspace/projects/scripts/restart.sh

# 查看日志
openclaw logs --follow
```

### 二维码生成
```bash
# 生成系统二维码
python3 /workspace/projects/scripts/generate_qr.py

# 生成智能助手二维码
python3 /workspace/projects/scripts/generate_bot_qr.py
```

## 已解决问题

### 1. 飞书卡片消息错误
- **错误**: card contains images but no imagekey is passed
- **解决**: 改用富文本（Post）格式

### 2. 监控脚本变量错误
- **错误**: 新品名称 is not defined
- **解决**: 修正变量命名（`新品名称` -> `productNames`）

### 3. PM2 进程启动失败
- **错误**: PM2 无法启动旧监控进程
- **解决**: 删除旧进程配置，使用新配置文件启动

### 4. 微信扫码无法访问
- **问题**: 内网地址无法在微信中访问
- **解决**: 创建智能助手界面，提供浏览器访问方案

## 待优化项

1. 配置公网域名，使智能助手可在微信中访问
2. 优化智能助手的自然语言理解能力
3. 添加数据持久化（使用数据库替代 JSON 文件）
4. 实现飞书与系统的深度集成（如通过飞书提交需求）
5. 添加用户认证和权限管理

## 更新日志

### 2025-03-12
- ✅ 完成样品需求管理系统
- ✅ 完成行业监控脚本配置
- ✅ 完成 H5 智能助手界面
- ✅ 生成智能助手二维码
- ✅ 优化服务启动流程

### 2025-03-11
- ✅ 配置飞书消息渠道
- ✅ 创建自动化监控脚本
- ✅ 配置 PM2 定时任务
- ✅ 修复飞书消息格式问题
- ✅ 修复监控脚本变量错误
