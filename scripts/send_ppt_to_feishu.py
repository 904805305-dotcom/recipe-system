#!/usr/bin/env python3
"""
发送PPT到飞书
"""

import requests
import json
import os
from pathlib import Path

# 飞书配置
APP_ID = "cli_a9246bb802f89cbd"
APP_SECRET = "jQ59WCanB2gmNQVF0IfBgePAPkHbk5uf"
WEBHOOK_URL = "https://open.feishu.cn/open-apis/bot/v2/hook/0b260829-43e7-4729-89c6-ad5f0442cb66"
PPT_PATH = "/workspace/projects/轻享深海鲜_MKT方案.pptx"

def get_app_access_token():
    """获取应用访问令牌"""
    url = "https://open.feishu.cn/open-apis/auth/v3/app_access_token/internal"
    headers = {"Content-Type": "application/json; charset=utf-8"}
    data = {
        "app_id": APP_ID,
        "app_secret": APP_SECRET
    }

    response = requests.post(url, headers=headers, json=data)
    result = response.json()

    if result["code"] == 0:
        return result["app_access_token"]
    else:
        raise Exception(f"获取token失败: {result}")

def upload_file(token, file_path, file_type="file"):
    """上传文件到飞书"""
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"文件不存在: {file_path}")

    file_name = os.path.basename(file_path)
    file_size = os.path.getsize(file_path)

    url = f"https://open.feishu.cn/open-apis/drive/v1/medias/upload_all"
    headers = {
        "Authorization": f"Bearer {token}",
    }

    # 准备文件上传
    files = {
        "file": (file_name, open(file_path, "rb"), "application/vnd.openxmlformats-officedocument.presentationml.presentation")
    }
    data = {
        "file_type": file_type,
        "file_name": file_name,
        "parent_type": "explorer",
        "parent_node": "root",
        "size": file_size
    }

    response = requests.post(url, headers=headers, data=data, files=files)
    result = response.json()

    if result["code"] == 0:
        return result["data"]["file_key"]
    else:
        raise Exception(f"上传文件失败: {result}")

def send_file_message(webhook_url, file_key):
    """通过Webhook发送文件消息"""
    url = webhook_url
    headers = {"Content-Type": "application/json; charset=utf-8"}

    data = {
        "msg_type": "file",
        "content": {
            "file_key": file_key
        }
    }

    response = requests.post(url, headers=headers, json=data)
    result = response.json()

    if result.get("StatusCode") == 0 or result.get("code") == 0:
        print("✅ 文件已发送到飞书")
        return True
    else:
        print(f"❌ 发送失败: {result}")
        return False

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
    print("🚀 开始发送PPT到飞书...")

    # 检查PPT文件是否存在
    if not os.path.exists(PPT_PATH):
        print(f"❌ PPT文件不存在: {PPT_PATH}")
        return

    file_size = os.path.getsize(PPT_PATH) / 1024  # KB
    print(f"📄 PPT文件: {os.path.basename(PPT_PATH)} ({file_size:.2f} KB)")

    try:
        # 1. 发送提示消息
        send_text_message(WEBHOOK_URL, "🎉 正在为您生成并发送PPT，请稍候...")

        # 2. 获取访问令牌
        print("🔑 正在获取飞书访问令牌...")
        token = get_app_access_token()
        print("✅ 访问令牌获取成功")

        # 3. 上传文件
        print("📤 正在上传PPT到飞书...")
        file_key = upload_file(token, PPT_PATH)
        print(f"✅ 文件上传成功，file_key: {file_key}")

        # 4. 发送文件消息
        print("📨 正在发送文件消息...")
        success = send_file_message(WEBHOOK_URL, file_key)

        if success:
            print("\n" + "="*50)
            print("🎉 PPT已成功发送到您的飞书！")
            print("="*50)

            # 发送完成消息
            send_text_message(WEBHOOK_URL, f"✅ PPT发送成功！\n\n📊 方案名称：轻享深海鲜_MKT方案\n📄 页数：7页\n🎨 风格：品牌级营销策划（大厂风格）\n\n您可以打开PPT查看完整内容！")
        else:
            print("❌ 发送失败")

    except Exception as e:
        print(f"❌ 错误: {e}")
        # 发送错误消息
        send_text_message(WEBHOOK_URL, f"❌ 发送PPT时出现错误: {str(e)}\n\n请稍后重试或联系技术支持。")

if __name__ == "__main__":
    main()
