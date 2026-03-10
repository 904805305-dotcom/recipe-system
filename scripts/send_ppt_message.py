#!/usr/bin/env python3
"""
发送PPT消息到飞书（富文本格式）
"""

import requests
import json
import os

WEBHOOK_URL = "https://open.feishu.cn/open-apis/bot/v2/hook/0b260829-43e7-4729-89c6-ad5f0442cb66"
PPT_PATH = "/workspace/projects/轻享深海鲜_MKT方案.pptx"

def send_post_message(webhook_url, content):
    """发送富文本消息"""
    url = webhook_url
    headers = {"Content-Type": "application/json; charset=utf-8"}

    data = {
        "msg_type": "post",
        "content": content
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

    # 构建富文本消息
    content = {
        "post": {
            "zh_cn": {
                "title": "🎉 PPT方案已生成",
                "content": [
                    [
                        {
                            "tag": "text",
                            "text": "您的「轻享深海鲜」品牌级营销PPT方案已经成功生成！\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "📊 "
                        },
                        {
                            "tag": "text",
                            "text": "方案名称",
                            "style": [
                                "bold"
                            ]
                        },
                        {
                            "tag": "text",
                            "text": "：轻享深海鲜_MKT方案\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "📄 "
                        },
                        {
                            "tag": "text",
                            "text": "页数",
                            "style": [
                                "bold"
                            ]
                        },
                        {
                            "tag": "text",
                            "text": f"：7页\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "📏 "
                        },
                        {
                            "tag": "text",
                            "text": "文件大小",
                            "style": [
                                "bold"
                            ]
                        },
                        {
                            "tag": "text",
                            "text": f"：{file_size:.2f} KB\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "🎨 "
                        },
                        {
                            "tag": "text",
                            "text": "设计风格",
                            "style": [
                                "bold"
                            ]
                        },
                        {
                            "tag": "text",
                            "text": "：品牌级营销策划（大厂风格）\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "📑 "
                        },
                        {
                            "tag": "text",
                            "text": "PPT结构",
                            "style": [
                                "bold"
                            ]
                        },
                        {
                            "tag": "text",
                            "text": "：\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "1. 震撼封面 - 深海渐变 + 主视觉冲击\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "2. 市场洞察 - 数据驱动 + 趋势分析\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "3. 品牌愿景 - 升华主题，建立高度\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "4. 核心价值主张 - 产品矩阵 + 3大维度优势\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "5. 活动机制总览 - 泳道图 + 时间轴\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "6. 奖励体系 - 阶梯式奖励，视觉化展示\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "7. 行动号召 - 强视觉冲击 + CTA按钮\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "💡 "
                        },
                        {
                            "tag": "text",
                            "text": "特色亮点",
                            "style": [
                                "bold"
                            ]
                        },
                        {
                            "tag": "text",
                            "text": "：\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "✓ 深海蓝主色调，品牌感强烈\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "✓ 数据可视化，专业可信\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "✓ 流程清晰，易于理解\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "✓ 情感共鸣，打动人心\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "📍 "
                        },
                        {
                            "tag": "text",
                            "text": "文件位置",
                            "style": [
                                "bold"
                            ]
                        },
                        {
                            "tag": "text",
                            "text": "：\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "/workspace/projects/轻享深海鲜_MKT方案.pptx\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "🚀 "
                        },
                        {
                            "tag": "text",
                            "text": "如何获取PPT",
                            "style": [
                                "bold"
                            ]
                        },
                        {
                            "tag": "text",
                            "text": "：\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "方式1：直接在项目目录中打开文件\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "方式2：使用命令下载到本地\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "方式3：联系我获取下载链接\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "\n"
                        }
                    ],
                    [
                        {
                            "tag": "text",
                            "text": "如需调整PPT内容或设计，请随时告诉我！"
                        }
                    ]
                ]
            }
        }
    }

    # 发送消息
    success = send_post_message(WEBHOOK_URL, content)

    if success:
        print("\n" + "="*50)
        print("🎉 PPT消息已成功发送到您的飞书！")
        print("="*50)

if __name__ == "__main__":
    main()
