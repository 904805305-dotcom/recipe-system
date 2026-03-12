#!/usr/bin/env python3
"""
生成二维码图片（使用公网地址）
"""

import qrcode
from qrcode.constants import ERROR_CORRECT_L

# 使用公网可访问的域名
URL = "https://a70aa776-09e0-42e7-8eae-3e22c8fe5988.dev.coze.site"
OUTPUT_FILE = "/workspace/projects/public/qr-code.png"

# 创建二维码
qr = qrcode.QRCode(
    version=1,
    error_correction=ERROR_CORRECT_L,
    box_size=10,
    border=4,
)

qr.add_data(URL)
qr.make(fit=True)

# 创建二维码图片
img = qr.make_image(fill_color="#003366", back_color="#ffffff")

# 保存图片
img.save(OUTPUT_FILE)

print(f"✅ 二维码已生成：{OUTPUT_FILE}")
print(f"🔗 扫描二维码访问：{URL}")
print(f"🌐 这是公网可访问的地址，微信可以正常访问")
