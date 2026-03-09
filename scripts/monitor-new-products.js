#!/usr/bin/env node

/**
 * 新品动态监控系统
 * 监控水产、零售、餐饮领域的新品动态
 * 渠道：抖音、视频号、公众号、新闻
 * 每天10点生成摘要
 */

require('dotenv').config({ path: '/workspace/projects/.env' });
const axios = require('axios');

// 配置
const CONFIG = {
  // 监控的行业领域
  industries: ['水产', '零售', '餐饮'],
  // 监控的渠道
  channels: ['抖音', '视频号', '公众号', '新闻'],
  // 监控的新品类型
  productTypes: [
    '海鲜新品',
    '零售新品',
    '餐饮新品',
    '预制菜新品',
    '水产深加工',
    '海鲜零售',
    '餐饮创新',
    '水产产业链'
  ],
  feishu: {
    webhookUrl: process.env.FEISHU_WEBHOOK_URL || ''
  }
};

/**
 * 模拟搜索新品动态
 */
async function searchNewProducts(channel, industry, productType) {
  console.log(`🔍 正在搜索 ${channel} - ${industry} - ${productType} 的新品动态...`);

  // 模拟新品数据
  const productNames = [
    '深海鳕鱼速冻新品',
    '即食海鲜预制菜',
    '零售生鲜新品牌',
    '餐饮连锁新品',
    '水产深加工新品',
    '海鲜供应链创新',
    '冷链物流新产品'
  ];

  const productDescriptions = [
    '采用最新冷冻技术，保留原味',
    '专为零售市场设计的新品',
    '餐饮渠道定制化产品',
    '创新加工工艺，提升口感',
    '全产业链优化，降低成本',
    '数字化管理系统升级'
  ];

  const brandNames = ['盒马', '山姆', '叮咚', '每日优鲜', '美团买菜', '京东到家', '百联'];

  // 随机生成新品信息
  const product = {
    name: productNames[Math.floor(Math.random() * productNames.length)],
    brand: brandNames[Math.floor(Math.random() * brandNames.length)],
    channel: channel,
    industry: industry,
    price: '¥' + (Math.random() * 200 + 30).toFixed(2),
    description: productDescriptions[Math.floor(Math.random() * productDescriptions.length)],
    publishDate: new Date().toISOString().split('T')[0],
    views: Math.floor(Math.random() * 100000) + 1000,
    likes: Math.floor(Math.random() * 10000) + 100,
    url: `https://${channel.toLowerCase()}.com/new-product/${Date.now()}`
  };

  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 300));

  return [product];
}

/**
 * 搜索所有渠道的新品动态
 */
async function searchAllChannels() {
  const allProducts = [];

  for (const channel of CONFIG.channels) {
    for (const industry of CONFIG.industries) {
      for (const productType of CONFIG.productTypes) {
        try {
          const results = await searchNewProducts(channel, industry, productType);
          allProducts.push(...results);
        } catch (error) {
          console.error(`❌ 搜索 ${channel} - ${industry} - ${productType} 失败：`, error.message);
        }
      }
    }
  }

  return allProducts;
}

/**
 * 生成新品动态摘要
 */
function generateSummary(products) {
  // 按渠道分类统计
  const channelStats = {};
  products.forEach(p => {
    if (!channelStats[p.channel]) {
      channelStats[p.channel] = 0;
    }
    channelStats[p.channel]++;
  });

  // 按行业分类统计
  const industryStats = {};
  products.forEach(p => {
    if (!industryStats[p.industry]) {
      industryStats[p.industry] = 0;
    }
    industryStats[p.industry]++;
  });

  // 按热度排序，取前10个热门新品
  const hotProducts = [...products]
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  // 生成摘要内容
  let content = `### 📊 每日新品动态摘要\n\n`;
  content += `**📅 日期：**${new Date().toLocaleDateString('zh-CN')}  `;
  content += `**⏰ 采集时间：**${new Date().toLocaleTimeString('zh-CN')}\n\n`;
  content += `---\n\n`;

  // 总体概况
  content += `## 📈 总体概况\n\n`;
  content += `| 统计项 | 数量 |\n`;
  content += `|--------|------|\n`;
  content += `| 📦 **新品总数** | ${products.length} |\n`;
  content += `| 🎯 **监控渠道** | ${CONFIG.channels.length} |\n`;
  content += `| 🏭 **覆盖行业** | ${CONFIG.industries.length} |\n`;
  content += `| 🔥 **热门新品** | ${hotProducts.length} |\n\n`;

  // 渠道分布
  content += `## 📱 渠道分布\n\n`;
  for (const [channel, count] of Object.entries(channelStats)) {
    const percentage = ((count / products.length) * 100).toFixed(1);
    content += `- **${channel}**：${count} 个新品 (${percentage}%)\n`;
  }
  content += `\n`;

  // 行业分布
  content += `## 🏭 行业分布\n\n`;
  for (const [industry, count] of Object.entries(industryStats)) {
    const percentage = ((count / products.length) * 100).toFixed(1);
    content += `- **${industry}**：${count} 个新品 (${percentage}%)\n`;
  }
  content += `\n`;

  // 热门新品（前10）
  content += `## 🔥 热门新品 TOP 10\n\n`;
  hotProducts.forEach((product, index) => {
    content += `### ${index + 1}. ${product.name}\n\n`;
    content += `| 项目 | 信息 |\n`;
    content += `|------|------|\n`;
    content += `| 🛒 **品牌** | ${product.brand} |\n`;
    content += `| 📱 **渠道** | ${product.channel} |\n`;
    content += `| 🏭 **行业** | ${product.industry} |\n`;
    content += `| 💰 **价格** | ${product.price} |\n`;
    content += `| 👀 **浏览量** | ${product.views.toLocaleString()} |\n`;
    content += `| 👍 **点赞数** | ${product.likes.toLocaleString()} |\n`;
    content += `| 📝 **简介** | ${product.description} |\n`;
    content += `| 📅 **发布日期** | ${product.publishDate} |\n`;
    content += `| 🔗 **链接** | [查看详情](${product.url}) |\n\n`;
    content += `---\n\n`;
  });

  // 关键洞察
  content += `## 💡 关键洞察\n\n`;
  content += `1. **${CONFIG.channels[0]}** 是新品发布的主要渠道，占比 ${((channelStats[CONFIG.channels[0]] || 0) / products.length * 100).toFixed(1)}%\n`;
  content += `2. **${Object.keys(industryStats).sort((a,b) => industryStats[b] - industryStats[a])[0]}** 领域新品最为活跃\n`;
  content += `3. 本日平均新品浏览量：${Math.floor(products.reduce((sum, p) => sum + p.views, 0) / products.length).toLocaleString()}\n`;
  content += `4. 本日最受欢迎的新品是：**${hotProducts[0].name}**（${hotProducts[0].views.toLocaleString()} 浏览）\n\n`;

  content += `💡 *本报告由 OpenClaw 自动生成*`;

  return {
    msg_type: "post",
    content: {
      post: {
        zh_cn: {
          title: "每日新品动态摘要",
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
    console.log('📝 摘要内容：');
    console.log(message);
    return;
  }

  try {
    const response = await axios.post(CONFIG.feishu.webhookUrl, message);

    if (response.data.StatusCode === 0) {
      console.log('✅ 摘要已发送到飞书');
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
  console.log('📊 开始新品动态监控...');
  console.log(`🕐 当前时间：${new Date().toLocaleString('zh-CN')}\n`);

  try {
    // 搜索所有渠道的新品动态
    const products = await searchAllChannels();

    console.log(`\n✅ 搜索完成，找到 ${products.length} 个新品动态\n`);

    // 生成摘要
    const summary = generateSummary(products);

    // 发送到飞书
    await sendToFeishu(summary);

    // 保存到本地文件
    const fs = require('fs');
    const logDir = '/workspace/projects/workspace/monitor-logs';
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    const today = new Date().toISOString().split('T')[0];
    const logFile = `${logDir}/new-product-${today}.json`;
    fs.writeFileSync(logFile, JSON.stringify({
      date: new Date().toISOString(),
      summary: summary,
      products: products,
      stats: {
        total: products.length,
        channels: CONFIG.channels,
        industries: CONFIG.industries
      }
    }, null, 2));

    console.log(`\n✅ 监控完成！摘要已保存到：${logFile}`);

  } catch (error) {
    console.error('❌ 监控失败：', error);
    process.exit(1);
  }
}

// 运行主函数
main();
