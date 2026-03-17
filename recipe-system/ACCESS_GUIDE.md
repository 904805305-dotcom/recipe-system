# 配方管理系统访问指南

## ⚠️ 重要说明

配方管理系统运行在 **端口 5010**，但由于使用内网地址 `9.128.213.66`，无法从外部网络直接访问。

## 🎯 如何访问

### 方法 1：在服务器本机访问（推荐）

如果您正在使用服务器终端或 SSH 连接：

1. **在服务器终端中测试**
   ```bash
   curl http://localhost:5010/api/recipes
   ```

2. **在服务器上的浏览器中打开**
   ```
   http://localhost:5010/index.html
   ```

### 方法 2：通过 SSH 隧道访问

如果您从远程连接到服务器：

```bash
# 在本地电脑运行此命令
ssh -L 5010:localhost:5010 username@server_ip

# 然后在本地浏览器访问
http://localhost:5010/index.html
```

### 方法 3：使用内网穿透工具（需要配置）

如需从外部网络访问，需要配置内网穿透工具，如：
- ngrok
- frp
- cloudflare tunnel

## ✅ 系统功能验证

### 1. API 测试 - 获取原料列表
```bash
curl http://localhost:5010/api/ingredients
```

**结果示例**：
```json
[
  {"id": 1, "name": "鱼糜", "category": "主料", "unit": "g", "cost_per_unit": 0.0155},
  {"id": 2, "name": "淀粉", "category": "辅料", "unit": "g", "cost_per_unit": 0.0023},
  {"id": 3, "name": "食盐", "category": "调味料", "unit": "g", "cost_per_unit": 0.0001},
  {"id": 4, "name": "料酒", "category": "调味料", "unit": "ml", "cost_per_unit": 0.0005},
  {"id": 5, "name": "鸡蛋", "category": "辅料", "unit": "个", "cost_per_unit": 0.01},
  {"id": 6, "name": "裹粉", "category": "辅料", "unit": "g", "cost_per_unit": 0.003},
  {"id": 7, "name": "蟹味素", "category": "调味料", "unit": "g", "cost_per_unit": 0.01},
  {"id": 8, "name": "植物油", "category": "辅料", "unit": "ml", "cost_per_unit": 0.0003}
]
```

### 2. API 测试 - 获取配方列表
```bash
curl http://localhost:5010/api/recipes
```

**当前已创建的配方**：
```json
{
  "id": 1773716176229,
  "name": "香辣蟹柳棒",
  "category": "鱼糜制品",
  "status": "已发布",
  "ingredients": [
    {"ingredient_id": 1, "amount": 1000, "unit": "g", "cost": 15.5},
    {"ingredient_id": 2, "amount": 50, "unit": "g", "cost": 0.115},
    {"ingredient_id": 7, "amount": 10, "unit": "g", "cost": 0.1}
  ],
  "process": [
    {"action": "混合", "time_min": 5, "temperature": 20},
    {"action": "成型", "time_min": 3, "temperature": 15}
  ]
}
```

## 📊 系统功能说明

### ✅ 已完成的功能

#### 1. 配方管理
- 创建新配方
- 查看配方列表
- 查看配方详情
- 编辑配方
- 删除配方
- 按分类和状态筛选
- 关键词搜索

#### 2. 四大产品分类
- 🐟 调理腌制产品
- 🥡 裹粉产品
- 🍗 裹粉裹浆预炸产品
- 🦀 鱼糜制品

#### 3. 配方数据结构
- 基本信息（名称、分类、状态、备注）
- 原料清单（原料名称、用量、单位、成本）
- 工艺流程（步骤、操作、时间、温度、湿度）
- 标签系统
- 版本历史记录

#### 4. 配方对比
- 多配方并排对比
- 差异可视化

#### 5. 数据导入导出
- Excel 导出配方

## 🚀 下一步操作

### 选项 A：创建更多示例配方

我可以为您创建更多示例配方，包括：
- 调理腌制产品（如：香辣鱼片）
- 裹粉产品（如：炸鱼排）
- 裹粉裹浆预炸产品（如：预炸虾球）

### 选项 B：导入您的 Excel 配方

如果您有 Excel 配方文件，我可以帮您：
1. 解析 Excel 文件
2. 批量导入配方到系统
3. 自动识别配方结构

### 选项 C：配置内网穿透

如需从外部网络访问，我可以帮您配置：
- ngrok 内网穿透
- frp 反向代理
- cloudflare tunnel

## 💡 推荐方案

**建议您在服务器本机访问系统**，这样可以：
- ✅ 无需额外配置
- ✅ 速度最快
- ✅ 功能完整

在服务器终端中运行：
```bash
# 如果服务器有浏览器，打开此地址
http://localhost:5010/index.html

# 或者在终端中测试 API
curl http://localhost:5010/api/recipes
```

## 📞 需要帮助？

请告诉我您的需求：
1. "创建更多示例配方"
2. "我有 Excel 文件要导入"
3. "配置内网穿透"
4. "查看系统文档"

---

**系统状态**: ✅ API 正常运行
**数据状态**: ✅ 8 种原料 + 1 个示例配方
**访问限制**: ⚠️ 仅限服务器本机访问
