#!/usr/bin/env node
/**
 * 样品需求管理系统
 * 集成飞书渠道，支持在线填写和实时通知
 */

const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = 5001;

// 配置
const CONFIG = {
  FEISHU_WEBHOOK_URL: process.env.FEISHU_WEBHOOK_URL || 'https://open.feishu.cn/open-apis/bot/v2/hook/0b260829-43e7-4729-89c6-ad5f0442cb66',
  DATA_FILE: path.join(__dirname, '../workspace/sample-requests.json')
};

// 中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// 数据管理
class DataManager {
  constructor(dataFile) {
    this.dataFile = dataFile;
  }

  async loadData() {
    try {
      const data = await fs.readFile(this.dataFile, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      // 如果文件不存在，返回空数组
      return [];
    }
  }

  async saveData(data) {
    await fs.writeFile(this.dataFile, JSON.stringify(data, null, 2), 'utf8');
  }

  async addRequest(request) {
    const requests = await this.loadData();
    const newRequest = {
      id: Date.now(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      ...request
    };
    requests.push(newRequest);
    await this.saveData(requests);
    return newRequest;
  }

  async updateRequest(id, updates) {
    const requests = await this.loadData();
    const index = requests.findIndex(r => r.id === id);
    if (index !== -1) {
      requests[index] = { ...requests[index], ...updates, updatedAt: new Date().toISOString() };
      await this.saveData(requests);
      return requests[index];
    }
    return null;
  }

  async getRequests(filters = {}) {
    let requests = await this.loadData();

    // 按状态过滤
    if (filters.status) {
      requests = requests.filter(r => r.status === filters.status);
    }

    // 按销售过滤
    if (filters.salesName) {
      requests = requests.filter(r => r.salesName === filters.salesName);
    }

    // 按日期范围过滤
    if (filters.startDate) {
      requests = requests.filter(r => new Date(r.createdAt) >= new Date(filters.startDate));
    }
    if (filters.endDate) {
      requests = requests.filter(r => new Date(r.createdAt) <= new Date(filters.endDate));
    }

    // 按创建时间倒序排序
    requests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return requests;
  }

  async getRequestById(id) {
    const requests = await this.loadData();
    return requests.find(r => r.id === id) || null;
  }
}

const dataManager = new DataManager(CONFIG.DATA_FILE);

// 飞书通知
class FeishuNotifier {
  constructor(webhookUrl) {
    this.webhookUrl = webhookUrl;
  }

  async sendMessage(message) {
    try {
      await axios.post(this.webhookUrl, {
        msg_type: 'text',
        content: {
          text: message
        }
      });
      console.log('✅ 飞书消息发送成功');
    } catch (error) {
      console.error('❌ 飞书消息发送失败:', error.message);
    }
  }

  async sendNewRequestNotification(request) {
    const message = `🔔 新样品需求提交

👤 销售人员：${request.salesName}
📝 需求描述：${request.description}
🎯 产品类型：${request.productType || '未填写'}
🔢 数量：${request.quantity || '未填写'}
⏰ 提交时间：${new Date(request.createdAt).toLocaleString('zh-CN')}

📊 需求ID：${request.id}

请尽快处理！`;

    await this.sendMessage(message);
  }

  async sendStatusUpdateNotification(request, oldStatus, newStatus) {
    const message = `📋 样品需求状态更新

📊 需求ID：${request.id}
👤 销售人员：${request.salesName}
📝 需求描述：${request.description}
🔄 状态变更：${oldStatus} → ${newStatus}
⏰ 更新时间：${new Date(request.updatedAt).toLocaleString('zh-CN')}`;

    await this.sendMessage(message);
  }
}

const feishuNotifier = new FeishuNotifier(CONFIG.FEISHU_WEBHOOK_URL);

// API 路由

// 首页 - 入口页面
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// 移动版页面
app.get('/mobile', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/mobile.html'));
});

// PC版填写页面
app.get('/form', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/sample-request.html'));
});

// 服务测试页面
app.get('/test', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/test.html'));
});

// 智能助手页面
app.get('/bot', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/bot.html'));
});

// 网络测试页面
app.get('/network-test', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/network-test.html'));
});

// 配方管理系统页面
app.get('/recipe', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/recipe.html'));
});

// 配方管理系统 API - 获取配方列表
app.get('/api/recipes', async (req, res) => {
  try {
    const recipeDataPath = path.join(__dirname, '../recipe-system/data/db.json');
    const data = await fs.readFile(recipeDataPath, 'utf8');
    const db = JSON.parse(data);
    res.json(db.recipes || []);
  } catch (e) {
    console.error('Error reading recipes:', e);
    res.json([]);
  }
});

// 配方管理系统 API - 获取原料列表
app.get('/api/ingredients', async (req, res) => {
  try {
    const recipeDataPath = path.join(__dirname, '../recipe-system/data/db.json');
    const data = await fs.readFile(recipeDataPath, 'utf8');
    const db = JSON.parse(data);
    res.json(db.ingredients || []);
  } catch (e) {
    console.error('Error reading ingredients:', e);
    res.json([]);
  }
});

// 管理页面
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/admin.html'));
});

// 提交样品需求
app.post('/api/requests', async (req, res) => {
  try {
    const { salesName, description, productType, quantity, priority, deadline } = req.body;

    if (!salesName || !description) {
      return res.status(400).json({ error: '销售姓名和需求描述为必填项' });
    }

    const newRequest = await dataManager.addRequest({
      salesName,
      description,
      productType,
      quantity,
      priority: priority || 'normal',
      deadline
    });

    // 发送飞书通知
    await feishuNotifier.sendNewRequestNotification(newRequest);

    res.json({ success: true, data: newRequest });
  } catch (error) {
    console.error('提交需求失败:', error);
    res.status(500).json({ error: '提交失败，请稍后重试' });
  }
});

// 获取所有需求
app.get('/api/requests', async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      salesName: req.query.salesName,
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };

    const requests = await dataManager.getRequests(filters);
    res.json({ success: true, data: requests });
  } catch (error) {
    console.error('获取需求列表失败:', error);
    res.status(500).json({ error: '获取失败，请稍后重试' });
  }
});

// 获取单个需求
app.get('/api/requests/:id', async (req, res) => {
  try {
    const request = await dataManager.getRequestById(parseInt(req.params.id));
    if (!request) {
      return res.status(404).json({ error: '需求不存在' });
    }
    res.json({ success: true, data: request });
  } catch (error) {
    console.error('获取需求详情失败:', error);
    res.status(500).json({ error: '获取失败，请稍后重试' });
  }
});

// 更新需求状态
app.put('/api/requests/:id', async (req, res) => {
  try {
    const { status, note, assignedTo } = req.body;

    if (!status) {
      return res.status(400).json({ error: '状态为必填项' });
    }

    const existingRequest = await dataManager.getRequestById(parseInt(req.params.id));
    if (!existingRequest) {
      return res.status(404).json({ error: '需求不存在' });
    }

    const oldStatus = existingRequest.status;
    const updatedRequest = await dataManager.updateRequest(parseInt(req.params.id), {
      status,
      note,
      assignedTo
    });

    // 发送状态更新通知
    await feishuNotifier.sendStatusUpdateNotification(updatedRequest, oldStatus, status);

    res.json({ success: true, data: updatedRequest });
  } catch (error) {
    console.error('更新需求失败:', error);
    res.status(500).json({ error: '更新失败，请稍后重试' });
  }
});

// 统计数据
app.get('/api/stats', async (req, res) => {
  try {
    const requests = await dataManager.getRequests();

    const stats = {
      total: requests.length,
      pending: requests.filter(r => r.status === 'pending').length,
      processing: requests.filter(r => r.status === 'processing').length,
      completed: requests.filter(r => r.status === 'completed').length,
      rejected: requests.filter(r => r.status === 'rejected').length,
      bySales: {}
    };

    // 按销售人员统计
    requests.forEach(r => {
      if (!stats.bySales[r.salesName]) {
        stats.bySales[r.salesName] = 0;
      }
      stats.bySales[r.salesName]++;
    });

    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({ error: '获取失败，请稍后重试' });
  }
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 样品需求管理系统已启动`);
  console.log(`📝 填写页面: http://localhost:${PORT}`);
  console.log(`🔧 管理页面: http://localhost:${PORT}/admin`);
  console.log(`📱 飞书通知已启用`);
});

module.exports = { app, dataManager, feishuNotifier };
