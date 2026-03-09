#!/usr/bin/env node

/**
 * 深海水产品监控脚本
 * 每天监控盒马、山姆、叮咚等平台的海产品信息
 * 并发送到飞书
 */

require('dotenv').config({ path: '/workspace/projects/.env' });
const axios = require('axios');

// 配置
const CONFIG = {
  platforms: ['盒马', '山姆', '叮咚'],
  products: [
    '鳕鱼预制菜',
    '虾预制菜',
    '三文鱼预制菜',
    '油炸虾',
    '油炸鳕鱼',
    '空气炸水产品'
  ],
  feishu: {
    webhookUrl: process.env.FEISHU_WEBHOOK_URL || ''
  }
};

/**
 * 模拟搜索产品信息
 * 实际应用中应该调用真实的搜索API或爬虫
 */
async function searchProducts(platform, product) {
  console.log(`🔍 正在搜索 ${platform} 平台的 ${product}...`);

  // 这里模拟返回结果
  // 实际应用中可以使用：
  // 1. 盒马开放平台API
  // 2. 山姆开放平台API
  // 3. 叮咚买菜开放平台API
  // 4. 或者使用搜索引擎搜索

  const mockResults = [
    {
      name: `${platform} ${product} 特惠版`,
      price: '¥' + (Math.random() * 100 + 50).toFixed(2),
      specs: '500g/包',
      description: '深海捕捞，新鲜速冻，保留原汁原味',
      url: `https://${platform.toLowerCase()}.com/product/${Date.now()}`
    }
  ];

  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 500));

  return mockResults;
}

/**
 * 搜索所有平台的产品信息
 */
async function searchAllPlatforms() {
  const allProducts = [];

  for (const platform of CONFIG.platforms) {
    for (const product of CONFIG.products) {
      try {
        const results = await searchProducts(platform, product);
        allProducts.push(...results);
      } catch (error) {
        console.error(`❌ 搜索 ${platform} - ${product} 失败：`, error.message);
      }
    }
  }

  return allProducts;
}

/**
 * 格式化为飞书富文本消息
 */
function formatFeishuMessage(products) {
  let message = `🦞 **深海水产品监控日报**\n\n`;
  message += `📅 日期：${new Date().toLocaleDateString('zh-CN')}\n`;
  message += `⏰ 采集时间：${new Date().toLocaleTimeString('zh-CN')}\n`;
  message += `📊 产品总数：${products.length}\n\n`;

  message += `## 📦 产品列表\n\n`;

  products.forEach((product, index) => {
    message += `### ${index + 1}. ${product.name}\n`;
    message += `💰 **价格**：${product.price}\n`;
    message += `📦 **规格**：${product.specs}\n`;
    message += `📝 **介绍**：${product.description}\n`;
    message += `🔗 **链接**：${product.url}\n\n`;
  });

  message += `---\n`;
  message += `💡 *本报告由 OpenClaw 自动生成*`;

  return message;
}

/**
 * 发送消息到飞书
 */
async function sendToFeishu(message) {
  if (!CONFIG.feishu.webhookUrl) {
    console.warn('⚠️  未配置飞书 Webhook URL，跳过发送');
    console.log('📝 消息内容：');
    console.log(message);
    return;
  }

  try {
    const response = await axios.post(CONFIG.feishu.webhookUrl, {
      msg_type: 'text',
      content: {
        text: message
      }
    });

    if (response.data.code === 0) {
      console.log('✅ 消息已发送到飞书');
    } else {
      console.error('❌ 发送到飞书失败：', response.data);
    }
  } catch (error) {
    console.error('❌ 发送到飞书出错：', error.message);
  }
}

/**
 * 主函数
 */
async function main() {
  console.log('🦞 开始深海水产品监控...');
  console.log(`🕐 当前时间：${new Date().toLocaleString('zh-CN')}\n`);

  try {
    // 搜索所有平台的产品
    const products = await searchAllPlatforms();

    // 格式化消息
    const message = formatFeishuMessage(products);

    // 发送到飞书
    await sendToFeishu(message);

    // 保存到本地文件
    const fs = require('fs');
    const logDir = '/workspace/projects/workspace/monitor-logs';
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    const today = new Date().toISOString().split('T')[0];
    const logFile = `${logDir}/seafood-${today}.json`;
    fs.writeFileSync(logFile, JSON.stringify({
      date: new Date().toISOString(),
      products: products,
      message: message
    }, null, 2));

    console.log(`\n✅ 监控完成！日志已保存到：${logFile}`);

  } catch (error) {
    console.error('❌ 监控失败：', error);
    process.exit(1);
  }
}

// 运行主函数
main();
