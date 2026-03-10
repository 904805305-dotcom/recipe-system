#!/usr/bin/env python3
"""
发送PPT消息到飞书（简化版）
"""

import requests
import os

WEBHOOK_URL = "https://open.feishu.cn/open-apis/bot/v2/hook/0b260829-43e7-4729-89c6-ad5f0442cb66"
PPT_PATH = "/workspace/projects/轻享深海鲜_MKT方案.pptx"

def send_text_message(webhook_url, text):
    """发送文本消息"""
    url = webhook_url
    headers = {"Content-Type": "application/json; charset=utf-8"}

    data = {
        "msg_type": "text",
        "content": {
            "text": text
        }
    }

    response = requests.post(url, headers=headers, json=data)
    result = response.json()

    if result.get("StatusCode") == 0 or result.get("code") == 0:
        print("✅ 消息已发送到飞书")
        return True
    else:
        print(f"❌ 发送失败: {result}")
        return False

def main():
    """主函数"""
    print("🚀 发送PPT消息到飞书...")

    # 检查PPT文件
    if not os.path.exists(PPT_PATH):
        print(f"❌ PPT文件不存在: {PPT_PATH}")
        return

    file_size = os.path.getsize(PPT_PATH) / 1024  # KB
    print(f"📄 PPT文件: {os.path.basename(PPT_PATH)} ({file_size:.2f} KB)")

    # 构建消息
    message = f"""🎉 PPT方案已生成！

您的「轻享深海鲜」品牌级营销PPT方案已经成功生成！

📊 方案名称：轻享深海鲜_MKT方案
📄 页数：7页
📏 文件大小：{file_size:.2f} KB
🎨 设计风格：品牌级营销策划（大厂风格）

📑 PPT结构：
1. 震撼封面 - 深海渐变 + 主视觉冲击
2. 市场洞察 - 数据驱动 + 趋势分析
3. 品牌愿景 - 升华主题，建立高度
4. 核心价值主张 - 产品矩阵 + 3大维度优势
5. 活动机制总览 - 泳道图 + 时间轴
6. 奖励体系 - 阶梯式奖励，视觉化展示
7. 行动号召 - 强视觉冲击 + CTA按钮

💡 特色亮点：
✓ 深海蓝主色调，品牌感强烈
✓ 数据可视化，专业可信
✓ 流程清晰，易于理解
✓ 情感共鸣，打动人心

📍 文件位置：
/workspace/projects/轻享深海鲜_MKT方案.pptx

如需调整PPT内容或设计，请随时告诉我！"""

    # 发送消息
    success = send_text_message(WEBHOOK_URL, message)

    if success:
        print("\n" + "="*50)
        print("🎉 PPT消息已成功发送到您的飞书！")
        print("="*50)

if __name__ == "__main__":
    main()
