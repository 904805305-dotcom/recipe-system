# 水产研发配方管理系统 - 架构设计

## 系统架构

```
📦 水产研发配方管理系统
│
├── 🌐 前端界面
│   ├── 配方库（分类展示）
│   ├── 配方详情与编辑
│   ├── 配方对比工具
│   ├── AI 分析面板
│   └── 智能助手对话界面
│
├── 🔧 后端服务
│   ├── 配方管理 API
│   ├── AI 分析服务
│   ├── 版本管理服务
│   └── 文件处理服务
│
├── 📊 数据层
│   ├── 配方数据库
│   ├── 原料数据库
│   ├── 版本历史
│   └── 用户权限
│
└── 🤖 AI 智能体
    ├── 配方理解
    ├── 配方对比
    ├── 配方优化
    └── 智能问答
```

## 核心功能模块

### 1. 配方管理模块
- ✅ 配方录入（手动录入 / Excel 导入）
- ✅ 配方分类（四大产品类型）
- ✅ 配方搜索与筛选
- ✅ 配方标签与标记
- ✅ 配方导出（Excel、PDF）

### 2. 配方版本管理
- ✅ 版本记录（自动保存每次修改）
- ✅ 版本对比（可视化差异）
- ✅ 版本回滚（恢复到任意历史版本）
- ✅ 变更日志（记录每次修改内容）

### 3. AI 配方分析
- ✅ 配方成本分析（原料成本占比）
- ✅ 配方相似度对比（找出相似配方）
- ✅ 配方优化建议（降低成本、改进口感）
- ✅ 原料替代推荐（替代方案对比）
- ✅ 配方标准化检查

### 4. 配方对比工具
- ✅ 多配方并排对比
- ✅ 原料用量差异高亮
- ✅ 配方相似度评分
- ✅ 工艺参数对比

### 5. 智能助手
- ✅ 自然语言查询配方
- ✅ 配方相关问题解答
- ✅ 配方修改建议
- ✅ 研发经验知识库

## 技术栈

### 前端
- Vue.js 3 + Element Plus（管理界面）
- ECharts（数据可视化）
- Tailwind CSS（样式）

### 后端
- Express.js（API 服务）
- Llama 3.2（本地 AI 模型，无需外网）
- SQLite（轻量级数据库）

### 集成
- OpenClaw（智能体框架）
- 飞书渠道（团队协作）

## 数据模型

### 配方（Recipe）
```json
{
  "id": 1,
  "name": "香辣蟹柳棒配方",
  "category": "鱼糜制品",
  "subcategory": "蟹柳棒",
  "version": "v1.2.3",
  "status": "已发布",
  "createdBy": "张三",
  "createdAt": "2025-03-12",
  "updatedAt": "2025-03-12",
  "ingredients": [
    {
      "name": "鱼糜",
      "amount": 1000,
      "unit": "g",
      "cost": 15.5
    },
    {
      "name": "淀粉",
      "amount": 50,
      "unit": "g",
      "cost": 2.3
    }
  ],
  "process": [
    {
      "step": 1,
      "action": "混合",
      "description": "将鱼糜和淀粉混合均匀",
      "time": 5,
      "temperature": 20
    }
  ],
  "tags": ["爆款", "高毛利"],
  "notes": "需要注意温度控制"
}
```

### 原料（Ingredient）
```json
{
  "id": 1,
  "name": "鱼糜",
  "category": "主料",
  "unit": "g",
  "costPerUnit": 0.0155,
  "supplier": "XX供应商",
  "status": "正常"
}
```

### 版本历史（Version）
```json
{
  "id": 1,
  "recipeId": 1,
  "version": "v1.2.2",
  "changes": "增加淀粉用量",
  "changedBy": "李四",
  "changedAt": "2025-03-11"
}
```

## API 设计

### 配方管理
```
GET    /api/recipes              - 获取配方列表
POST   /api/recipes              - 创建新配方
GET    /api/recipes/:id          - 获取配方详情
PUT    /api/recipes/:id          - 更新配方
DELETE /api/recipes/:id          - 删除配方
```

### 配方分类
```
GET    /api/categories           - 获取分类列表
GET    /api/recipes/category/:id - 按分类获取配方
```

### 版本管理
```
GET    /api/recipes/:id/versions      - 获取版本历史
POST   /api/recipes/:id/versions      - 创建新版本
GET    /api/recipes/:id/versions/:vid - 获取特定版本
PUT    /api/recipes/:id/rollback/:vid - 回滚到指定版本
```

### AI 分析
```
POST   /api/ai/analyze-cost      - 成本分析
POST   /api/ai/compare           - 配方对比
POST   /api/ai/optimize          - 配方优化
POST   /api/ai/substitute        - 原料替代
```

### 智能助手
```
POST   /api/bot/chat             - 智能对话
```

## 实施计划

### Phase 1: 基础配方管理（核心功能）
- 配方数据库设计
- 配方 CRUD 接口
- 配方管理界面
- Excel 导入导出

### Phase 2: 版本管理
- 版本控制功能
- 版本对比界面
- 变更日志

### Phase 3: AI 分析
- 集成本地 LLM
- 配方成本分析
- 配方相似度对比
- 配方优化建议

### Phase 4: 智能助手
- 对话界面
- 自然语言理解
- 知识库集成

## 数据迁移策略

### 从 Excel 迁移
1. 创建统一的 Excel 模板
2. 批量导入现有配方
3. 数据清洗和标准化
4. 人工审核和调整

## 安全与权限

### 权限级别
- **管理员**: 完全访问权限
- **研发员**: 创建、编辑、查看
- **查看者**: 仅查看
- **审核员**: 配方审批

### 数据安全
- 配方版本加密存储
- 操作日志记录
- 敏感信息脱敏

## 部署方案

### 本地部署
- 所有数据存储在本地
- 无需外网连接
- 适合内部使用

### 云端部署（可选）
- 支持云端备份
- 团队远程协作
- 数据加密传输
