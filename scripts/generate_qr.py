#!/usr/bin/env python3
"""
生成二维码图片
"""

import qrcode
from qrcode.constants import ERROR_CORRECT_L

# 配置
URL = "http://9.128.213.66:5001"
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
