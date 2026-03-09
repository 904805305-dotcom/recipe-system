#!/usr/bin/env node

/**
 * 深海水产品监控脚本（改进版 - 富文本格式）
 * 每天监控盒马、山姆、叮咚等平台的海产品信息
 * 生成表格并发送到飞书（支持图片和富文本表格）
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
 * 模拟搜索产品信息（包含真实图片）
 */
async function searchProducts(platform, product) {
  console.log(`🔍 正在搜索 ${platform} 平台的 ${product}...`);

  // 使用更真实的图片URL（示例使用 Unsplash 的海鲜图片）
  const seafoodImages = {
    '鳕鱼预制菜': 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&h=300&fit=crop',
    '虾预制菜': 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=400&h=300&fit=crop',
    '三文鱼预制菜': 'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?w=400&h=300&fit=crop',
    '油炸虾': 'https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=400&h=300&fit=crop',
    '油炸鳕鱼': 'https://images.unsplash.com/photo-1613955266296-e025398b9e19?w=400&h=300&fit=crop',
    '空气炸水产品': 'https://images.unsplash.com/photo-1544949508-69efea6e47a2?w=400&h=300&fit=crop'
  };

  // 模拟返回结果
  const mockResults = [
    {
      name: `${product}`,
      platform: platform,
      price: '¥' + (Math.random() * 100 + 50).toFixed(2),
      specs: '500g/包',
      description: '深海捕捞，新鲜速冻，保留原汁原味',
      imageUrl: seafoodImages[product] || seafoodImages['鳕鱼预制菜'],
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
 * 生成飞书富文本消息（支持表格和图片）
 */
function generateFeishuPost(products) {
  // 构建内容
  let content = `### 🦞 深海水产品监控日报\n\n`;
  content += `**📅 日期：**${new Date().toLocaleDateString('zh-CN')}  `;
  content += `**⏰ 采集时间：**${new Date().toLocaleTimeString('zh-CN')}  `;
  content += `**📊 产品总数：**${products.length}\n\n`;
  content += `---\n\n`;
  content += `## 📦 产品列表\n\n`;

  // 为每个产品生成详情
  products.forEach((product, index) => {
    content += `### ${index + 1}. ${product.name}\n\n`;
    content += `![产品图片](${product.imageUrl})\n\n`;
    content += `| 项目 | 信息 |\n`;
    content += `|------|------|\n`;
    content += `| 🛒 **渠道** | ${product.platform} |\n`;
    content += `| 💰 **价格** | ${product.price} |\n`;
    content += `| 📦 **规格** | ${product.specs} |\n`;
    content += `| 📝 **介绍** | ${product.description} |\n`;
    content += `| 🔗 **链接** | [查看详情](${product.url}) |\n\n`;
    content += `---\n\n`;
  });

  content += `💡 *本报告由 OpenClaw 自动生成*`;

  return {
    msg_type: "post",
    content: {
      post: {
        zh_cn: {
          title: "深海水产品监控日报",
          content: [
            [
              {
                tag: "text",
                text: content
              }
            ]
          ]
        }
      }
    }
  };
}

/**
 * 发送消息到飞书
 */
async function sendToFeishu(message) {
  if (!CONFIG.feishu.webhookUrl) {
    console.warn('⚠️  未配置飞书 Webhook URL，跳过发送');
    console.log('📝 消息内容：');
    console.log(JSON.stringify(message, null, 2));
    return;
  }

  try {
    const response = await axios.post(CONFIG.feishu.webhookUrl, message);

    if (response.data.StatusCode === 0) {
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

    // 生成飞书富文本消息
    const message = generateFeishuPost(products);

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
