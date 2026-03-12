#!/usr/bin/env python3
"""
生成分享海报（使用公网地址）
包含二维码、标题和Slogan
"""

from PIL import Image, ImageDraw, ImageFont
import os

# 配置
QR_CODE_PATH = "/workspace/projects/public/qr-code.png"
OUTPUT_FILE = "/workspace/projects/public/share-poster.png"
PUBLIC_URL = "https://a70aa776-09e0-42e7-8eae-3e22c8fe5988.dev.coze.site"

# 创建海报
poster_width = 600
poster_height = 800

# 深海蓝色渐变背景
poster = Image.new('RGB', (poster_width, poster_height))
draw = ImageDraw.Draw(poster)

# 绘制渐变背景
for y in range(poster_height):
    r = int(0 + (255 - 0) * y / poster_height * 0.3)
    g = int(51 + (102 - 51) * y / poster_height * 0.5)
    b = int(102 + (255 - 102) * y / poster_height * 0.7)
    draw.rectangle([(0, y), (poster_width, y + 1)], fill=(r, g, b))

# 加载二维码
qr_code = Image.open(QR_CODE_PATH)
qr_code = qr_code.resize((240, 240))

# 计算二维码位置（居中）
qr_x = (poster_width - 240) // 2
qr_y = 350

# 绘制白色背景框
draw.rectangle(
    [(qr_x - 20, qr_y - 20), (qr_x + 260, qr_y + 260)],
    fill=(255, 255, 255),
    outline=(255, 255, 255),
    width=5
)

# 粘贴二维码
poster.paste(qr_code, (qr_x, qr_y))

# 添加标题（使用默认字体）
title = "样品需求系统"
title_font_size = 48

# 计算标题位置（居中）
title_bbox = draw.textbbox((0, 0), title, font=None)
title_width = title_bbox[2] - title_bbox[0]
title_x = (poster_width - title_width) // 2
title_y = 80

# 绘制标题
draw.text((title_x, title_y), title, fill=(255, 255, 255), font=None)

# 添加副标题
subtitle = "研发部门管理平台"
subtitle_font_size = 24

subtitle_bbox = draw.textbbox((0, 0), subtitle, font=None)
subtitle_width = subtitle_bbox[2] - subtitle_bbox[0]
subtitle_x = (poster_width - subtitle_width) // 2
subtitle_y = title_y + 70

draw.text((subtitle_x, subtitle_y), subtitle, fill=(200, 200, 255), font=None)

# 添加URL提示
url_text = "公网可访问地址"
url_bbox = draw.textbbox((0, 0), url_text, font=None)
url_width = url_bbox[2] - url_bbox[0]
url_x = (poster_width - url_width) // 2
url_y = subtitle_y + 50

draw.text((url_x, url_y), url_text, fill=(150, 255, 150), font=None)

# 添加Slogan
slogan = "样品样品，都是优品"
slogan_font_size = 36

slogan_bbox = draw.textbbox((0, 0), slogan, font=None)
slogan_width = slogan_bbox[2] - slogan_bbox[0]
slogan_x = (poster_width - slogan_width) // 2
slogan_y = 650

# 绘制Slogan背景
draw.rectangle(
    [(50, slogan_y - 15), (poster_width - 50, slogan_y + 50)],
    fill=(0, 51, 102)
)

# 绘制Slogan
draw.text((slogan_x, slogan_y), slogan, fill=(255, 200, 0), font=None)

# 添加提示文字
hint = "扫码快速访问（微信可访问）"
hint_bbox = draw.textbbox((0, 0), hint, font=None)
hint_width = hint_bbox[2] - hint_bbox[0]
hint_x = (poster_width - hint_width) // 2
hint_y = 610

draw.text((hint_x, hint_y), hint, fill=(200, 200, 200), font=None)

# 添加底部信息
footer = "支持移动端 · 实时通知 · 高效管理"
footer_bbox = draw.textbbox((0, 0), footer, font=None)
footer_width = footer_bbox[2] - footer_bbox[0]
footer_x = (poster_width - footer_width) // 2
footer_y = 750

draw.text((footer_x, footer_y), footer, fill=(150, 150, 150), font=None)

# 保存海报
poster.save(OUTPUT_FILE, 'PNG')

print(f"✅ 分享海报已生成：{OUTPUT_FILE}")
print(f"📐 尺寸：{poster_width}x{poster_height}")
print(f"🔗 访问地址：{PUBLIC_URL}")
print(f"📱 微信可以正常访问！")
