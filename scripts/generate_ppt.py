#!/usr/bin/env python3
"""
轻享深海鲜 PPT 生成脚本
使用 python-pptx 库生成品牌级营销PPT
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import nsmap
import os

# 颜色定义
COLOR_DEEP_BLUE = RGBColor(0, 51, 102)      # #003366
COLOR_OCEAN_CYAN = RGBColor(0, 136, 204)   # #0088CC
COLOR_VIBRANT_ORANGE = RGBColor(255, 107, 53) # #FF6B35
COLOR_WHITE = RGBColor(255, 255, 255)
COLOR_DARK_GRAY = RGBColor(51, 51, 51)

def add_cover_slide(prs):
    """第1页：震撼封面"""
    slide_layout = prs.slide_layouts[6]  # 空白布局
    slide = prs.slides.add_slide(slide_layout)

    # 背景 - 深海渐变效果（用半透明矩形模拟）
    background = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height
    )
    background.fill.solid()
    background.fill.fore_color.rgb = COLOR_DEEP_BLUE
    background.line.fill.background()

    # 主标题
    title_box = slide.shapes.add_textbox(
        Inches(1), Inches(2.5), Inches(8), Inches(1.5)
    )
    title_frame = title_box.text_frame
    title_frame.text = """"轻"享深海鲜"""
    title_para = title_frame.paragraphs[0]
    title_para.font.size = Pt(72)
    title_para.font.bold = True
    title_para.font.color.rgb = COLOR_WHITE
    title_para.alignment = PP_ALIGN.CENTER

    # 副标题
    subtitle_box = slide.shapes.add_textbox(
        Inches(1), Inches(4), Inches(8), Inches(0.8)
    )
    subtitle_frame = subtitle_box.text_frame
    subtitle_frame.text = "甩掉多余体重 · 拥抱健康人生"
    subtitle_para = subtitle_frame.paragraphs[0]
    subtitle_para.font.size = Pt(36)
    subtitle_para.font.color.rgb = COLOR_OCEAN_CYAN
    subtitle_para.alignment = PP_ALIGN.CENTER

    # Slogan
    slogan_box = slide.shapes.add_textbox(
        Inches(1), Inches(5), Inches(8), Inches(0.6)
    )
    slogan_frame = slogan_box.text_frame
    slogan_frame.text = "深海珍味 · 健康加成"
    slogan_para = slogan_frame.paragraphs[0]
    slogan_para.font.size = Pt(24)
    slogan_para.font.color.rgb = COLOR_VIBRANT_ORANGE
    slogan_para.alignment = PP_ALIGN.CENTER

    # 品牌和时间
    info_box = slide.shapes.add_textbox(
        Inches(1), Inches(6.5), Inches(8), Inches(0.8)
    )
    info_frame = info_box.text_frame
    info_frame.text = "一诺深海 × 健康生活伙伴\n2026.03 - 2026.12"
    info_para = info_frame.paragraphs[0]
    info_para.font.size = Pt(18)
    info_para.font.color.rgb = COLOR_WHITE
    info_para.alignment = PP_ALIGN.CENTER

def add_market_insight_slide(prs):
    """第2页：市场洞察"""
    slide_layout = prs.slide_layouts[6]
    slide = prs.slides.add_slide(slide_layout)

    # 标题
    title_box = slide.shapes.add_textbox(
        Inches(0.5), Inches(0.5), Inches(9), Inches(0.8)
    )
    title_frame = title_box.text_frame
    title_frame.text = "市场洞察 | Market Insight"
    title_para = title_frame.paragraphs[0]
    title_para.font.size = Pt(44)
    title_para.font.bold = True
    title_para.font.color.rgb = COLOR_DEEP_BLUE

    # 数据表格
    table_data = [
        ['指标', '数据', '同比增长', '含义'],
        ['中国健康体重管理市场规模', '4500亿元', '+18%', '市场潜力巨大'],
        ['25-45岁人群BMI超标率', '34.2%', '+5.3%', '目标客群庞大'],
        ['健康食品消费增速', '23.5%', '行业平均8.2%', '增长动力强劲'],
        ['深海鱼认知度提升', '42% → 68%', '+26%', '消费教育已成熟']
    ]

    table = slide.shapes.add_table(
        5, 4,
        Inches(0.5), Inches(1.5),
        Inches(9), Inches(3)
    ).table

    # 设置表格内容
    for i, row_data in enumerate(table_data):
        for j, cell_data in enumerate(row_data):
            cell = table.rows[i].cells[j]
            cell.text = cell_data
            cell.text_frame.paragraphs[0].font.size = Pt(14)

            # 表头样式
            if i == 0:
                cell.fill.solid()
                cell.fill.fore_color.rgb = COLOR_DEEP_BLUE
                cell.text_frame.paragraphs[0].font.color.rgb = COLOR_WHITE
                cell.text_frame.paragraphs[0].font.bold = True

    # 关键洞察
    insight_box = slide.shapes.add_textbox(
        Inches(0.5), Inches(5), Inches(9), Inches(2)
    )
    insight_frame = insight_box.text_frame
    insight_frame.text = '关键洞察\n\n趋势1：健康体重管理从"减重"转向"健康生活方式"\n趋势2：深海鱼从"奢侈品"转向"日常健康食材"\n趋势3：线下体验 + 线上联动成为主流营销模式'
    insight_para = insight_frame.paragraphs[0]
    insight_para.font.size = Pt(20)
    insight_para.font.bold = True
    insight_para.font.color.rgb = COLOR_DEEP_BLUE
    insight_frame.paragraphs[1].font.size = Pt(16)
    insight_frame.paragraphs[1].font.color.rgb = COLOR_DARK_GRAY

def add_brand_vision_slide(prs):
    """第3页：品牌愿景"""
    slide_layout = prs.slide_layouts[6]
    slide = prs.slides.add_slide(slide_layout)

    # 标题
    title_box = slide.shapes.add_textbox(
        Inches(0.5), Inches(0.5), Inches(9), Inches(0.8)
    )
    title_frame = title_box.text_frame
    title_frame.text = "品牌愿景 | Brand Vision"
    title_para = title_frame.paragraphs[0]
    title_para.font.size = Pt(44)
    title_para.font.bold = True
    title_para.font.color.rgb = COLOR_DEEP_BLUE

    # 主文案
    main_box = slide.shapes.add_textbox(
        Inches(1), Inches(1.8), Inches(8), Inches(0.8)
    )
    main_frame = main_box.text_frame
    main_frame.text = "我们不只是卖鱼，我们是在打造一种健康生活方式"
    main_para = main_frame.paragraphs[0]
    main_para.font.size = Pt(28)
    main_para.font.color.rgb = COLOR_VIBRANT_ORANGE
    main_para.alignment = PP_ALIGN.CENTER

    # 品牌使命
    mission_box = slide.shapes.add_textbox(
        Inches(1), Inches(3), Inches(8), Inches(0.6)
    )
    mission_frame = mission_box.text_frame
    mission_frame.text = "品牌使命：让每个家庭都能享受深海健康美味"
    mission_para = mission_frame.paragraphs[0]
    mission_para.font.size = Pt(24)
    mission_para.font.color.rgb = COLOR_DEEP_BLUE
    mission_para.alignment = PP_ALIGN.CENTER

    # 品牌愿景
    vision_box = slide.shapes.add_textbox(
        Inches(1), Inches(3.8), Inches(8), Inches(0.6)
    )
    vision_frame = vision_box.text_frame
    vision_frame.text = "品牌愿景：成为健康体重管理领域的深海食材领导者"
    vision_para = vision_frame.paragraphs[0]
    vision_para.font.size = Pt(24)
    vision_para.font.color.rgb = COLOR_OCEAN_CYAN
    vision_para.alignment = PP_ALIGN.CENTER

    # 品牌价值观
    values_box = slide.shapes.add_textbox(
        Inches(1), Inches(5), Inches(8), Inches(2)
    )
    values_frame = values_box.text_frame
    values_frame.text = "品牌价值观\n\n· 自然：可持续捕捞，尊重海洋生态\n· 健康：科学配方，营养精准配比\n· 可信：全程溯源，品质保证\n· 创新：持续研发，引领行业"
    values_para = values_frame.paragraphs[0]
    values_para.font.size = Pt(20)
    values_para.font.bold = True
    values_para.font.color.rgb = COLOR_DEEP_BLUE
    for i in range(1, 5):
        values_frame.paragraphs[i].font.size = Pt(18)
        values_frame.paragraphs[i].font.color.rgb = COLOR_DARK_GRAY

def add_value_proposition_slide(prs):
    """第4页：核心价值主张"""
    slide_layout = prs.slide_layouts[6]
    slide = prs.slides.add_slide(slide_layout)

    # 标题
    title_box = slide.shapes.add_textbox(
        Inches(0.5), Inches(0.5), Inches(9), Inches(0.8)
    )
    title_frame = title_box.text_frame
    title_frame.text = "核心价值主张 | Value Proposition"
    title_para = title_frame.paragraphs[0]
    title_para.font.size = Pt(44)
    title_para.font.bold = True
    title_para.font.color.rgb = COLOR_DEEP_BLUE

    # 产品特点
    products = [
        "阿拉斯加狭鳕鱼 - 82千卡/100g，18.4g蛋白质，Omega-3+",
        "大西洋真鳕 - 88千卡/100g，20.1g蛋白质，维D+硒",
        "太平洋粉鲑鱼 - 127千卡/100g，20.4g蛋白质，Omega-3+",
        "南美白虾 - 99千卡/100g，20.6g蛋白质，虾青素+",
        "大西洋三文鱼 - 208千卡/100g，17.2g蛋白质，Omega-3 80%+"
    ]

    product_box = slide.shapes.add_textbox(
        Inches(0.5), Inches(1.5), Inches(4.5), Inches(3.5)
    )
    product_frame = product_box.text_frame
    product_frame.word_wrap = True

    for i, product in enumerate(products):
        if i > 0:
            p = product_frame.add_paragraph()
        else:
            p = product_frame.paragraphs[0]
        p.text = f"• {product}"
        p.font.size = Pt(14)
        p.font.color.rgb = COLOR_DARK_GRAY
        p.space_after = Pt(8)

    # 3大维度优势
    advantage_box = slide.shapes.add_textbox(
        Inches(5.5), Inches(1.5), Inches(4), Inches(3.5)
    )
    advantage_frame = advantage_box.text_frame

    advantages = [
        "营养维度：高蛋白·低脂肪·富含Omega-3",
        "体验维度：口感鲜美·烹饪便捷·0油烟",
        "信任维度：深海直供·全程溯源·品质保证"
    ]

    for i, advantage in enumerate(advantages):
        if i > 0:
            p = advantage_frame.add_paragraph()
        else:
            p = advantage_frame.paragraphs[0]
        p.text = advantage
        p.font.size = Pt(16)
        p.font.bold = True
        p.font.color.rgb = COLOR_OCEAN_CYAN
        p.space_after = Pt(12)

    # 核心卖点
    selling_box = slide.shapes.add_textbox(
        Inches(0.5), Inches(5.5), Inches(9), Inches(1.5)
    )
    selling_frame = selling_box.text_frame
    selling_frame.text = "核心卖点\n\n✓ 低热量高蛋白，科学配比，易于吸收\n✓ 富含Omega-3，促进脂肪代谢\n✓ 口感鲜美，家庭友好，烹饪便捷"
    selling_para = selling_frame.paragraphs[0]
    selling_para.font.size = Pt(20)
    selling_para.font.bold = True
    selling_para.font.color.rgb = COLOR_VIBRANT_ORANGE
    for i in range(1, 4):
        selling_frame.paragraphs[i].font.size = Pt(18)
        selling_frame.paragraphs[i].font.color.rgb = COLOR_DARK_GRAY

def add_mechanism_slide(prs):
    """第5页：活动机制总览"""
    slide_layout = prs.slide_layouts[6]
    slide = prs.slides.add_slide(slide_layout)

    # 标题
    title_box = slide.shapes.add_textbox(
        Inches(0.5), Inches(0.5), Inches(9), Inches(0.8)
    )
    title_frame = title_box.text_frame
    title_frame.text = "活动机制总览 | Mechanism Overview"
    title_para = title_frame.paragraphs[0]
    title_para.font.size = Pt(44)
    title_para.font.bold = True
    title_para.font.color.rgb = COLOR_DEEP_BLUE

    # 活动阶段
    phases = [
        ("报名期", "3.15-3.24", "线下称重·建立档案·初始数据"),
        ("体重管理期", "3.25-12.31", "定期打卡·视频分享·专家指导"),
        ("兑奖期", "1.1-1.10", "体重验证·奖品兑换·成果展示")
    ]

    # 添加3个阶段卡片
    card_width = Inches(2.8)
    card_height = Inches(2.5)
    left_start = Inches(0.5)
    top = Inches(1.8)
    gap = Inches(0.2)

    for i, (phase_name, date, actions) in enumerate(phases):
        left = left_start + i * (card_width + gap)

        # 卡片背景
        card = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE,
            left, top, card_width, card_height
        )
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_DEEP_BLUE if i == 0 else COLOR_OCEAN_CYAN if i == 1 else COLOR_VIBRANT_ORANGE
        card.line.color.rgb = COLOR_WHITE
        card.line.width = Pt(2)

        # 阶段名称
        text_box = slide.shapes.add_textbox(
            left + Inches(0.1), top + Inches(0.2), card_width - Inches(0.2), Inches(0.5)
        )
        text_frame = text_box.text_frame
        text_frame.text = phase_name
        text_frame.paragraphs[0].font.size = Pt(22)
        text_frame.paragraphs[0].font.bold = True
        text_frame.paragraphs[0].font.color.rgb = COLOR_WHITE
        text_frame.paragraphs[0].alignment = PP_ALIGN.CENTER

        # 时间
        date_box = slide.shapes.add_textbox(
            left + Inches(0.1), top + Inches(0.7), card_width - Inches(0.2), Inches(0.4)
        )
        date_frame = date_box.text_frame
        date_frame.text = date
        date_frame.paragraphs[0].font.size = Pt(18)
        date_frame.paragraphs[0].font.color.rgb = COLOR_WHITE
        date_frame.paragraphs[0].alignment = PP_ALIGN.CENTER

        # 动作
        action_box = slide.shapes.add_textbox(
            left + Inches(0.1), top + Inches(1.2), card_width - Inches(0.2), Inches(1.1)
        )
        action_frame = action_box.text_frame
        action_frame.text = actions.replace("·", "\n·")
        action_frame.paragraphs[0].font.size = Pt(12)
        action_frame.paragraphs[0].font.color.rgb = COLOR_WHITE
        action_frame.paragraphs[0].alignment = PP_ALIGN.CENTER

    # 参与流程
    flow_box = slide.shapes.add_textbox(
        Inches(0.5), Inches(4.8), Inches(9), Inches(2)
    )
    flow_frame = flow_box.text_frame
    flow_frame.text = "参与流程\n\n用户 → 到店称重 → 建立档案 → 视频号打卡\n         ↓                    ↓\n     定期称重 ←───── 奖励积分\n         ↓                    ↓\n     达成目标 → 电商平台兑换"
    flow_para = flow_frame.paragraphs[0]
    flow_para.font.size = Pt(20)
    flow_para.font.bold = True
    flow_para.font.color.rgb = COLOR_DEEP_BLUE

def add_reward_slide(prs):
    """第7页：奖励体系"""
    slide_layout = prs.slide_layouts[6]
    slide = prs.slides.add_slide(slide_layout)

    # 标题
    title_box = slide.shapes.add_textbox(
        Inches(0.5), Inches(0.5), Inches(9), Inches(0.8)
    )
    title_frame = title_box.text_frame
    title_frame.text = "奖励体系 | Reward System"
    title_para = title_frame.paragraphs[0]
    title_para.font.size = Pt(44)
    title_para.font.bold = True
    title_para.font.color.rgb = COLOR_DEEP_BLUE

    # 奖励阶梯
    rewards = [
        ("甩掉1斤", "阿拉斯加狭鳕鱼 1斤", "或 南美白虾 3斤"),
        ("甩掉2斤", "大西洋真鳕 1斤", "或 阿根廷红虾 2斤"),
        ("甩掉3斤", "太平洋粉鲑鱼 1斤", "或 黑虎虾 2斤"),
        ("甩掉4斤", "银鲑 1斤", "或 大西洋三文鱼 1斤"),
        ("甩掉10斤", "🎁 价值200元 一诺深海产品大礼包", "(鳕鱼虾饼+鳕鱼面+蟹柳棒)"),
        ("甩掉20斤", "🎁 价值500元 深海鱼豪华大礼包", "(狭鳕+真鳕+三文鱼)")
    ]

    for i, (weight, reward1, reward2) in enumerate(rewards):
        top = Inches(1.5 + i * Inches(0.8))

        # 体重目标
        weight_box = slide.shapes.add_textbox(
            Inches(0.5), top, Inches(1.5), Inches(0.6)
        )
        weight_frame = weight_box.text_frame
        weight_frame.text = weight
        weight_frame.paragraphs[0].font.size = Pt(18)
        weight_frame.paragraphs[0].font.bold = True
        weight_frame.paragraphs[0].font.color.rgb = COLOR_VIBRANT_ORANGE

        # 奖品
        reward_box = slide.shapes.add_textbox(
            Inches(2.2), top, Inches(7.3), Inches(0.6)
        )
        reward_frame = reward_box.text_frame
        reward_frame.text = f"{reward1}  {reward2}"
        reward_frame.paragraphs[0].font.size = Pt(16)
        reward_frame.paragraphs[0].font.color.rgb = COLOR_DARK_GRAY

def add_summary_slide(prs):
    """最后一页：总结"""
    slide_layout = prs.slide_layouts[6]
    slide = prs.slides.add_slide(slide_layout)

    # 背景
    background = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height
    )
    background.fill.solid()
    background.fill.fore_color.rgb = COLOR_DEEP_BLUE
    background.line.fill.background()

    # 主标题
    title_box = slide.shapes.add_textbox(
        Inches(1), Inches(2), Inches(8), Inches(1)
    )
    title_frame = title_box.text_frame
    title_frame.text = "现在就开始"
    title_para = title_frame.paragraphs[0]
    title_para.font.size = Pt(72)
    title_para.font.bold = True
    title_para.font.color.rgb = COLOR_WHITE
    title_para.alignment = PP_ALIGN.CENTER

    # 副标题
    subtitle_box = slide.shapes.add_textbox(
        Inches(1), Inches(3.2), Inches(8), Inches(0.6)
    )
    subtitle_frame = subtitle_box.text_frame
    subtitle_frame.text = "甩掉多余体重，拥抱健康人生"
    subtitle_para = subtitle_frame.paragraphs[0]
    subtitle_para.font.size = Pt(36)
    subtitle_para.font.color.rgb = COLOR_OCEAN_CYAN
    subtitle_para.alignment = PP_ALIGN.CENTER

    # 行动号召
    cta_box = slide.shapes.add_textbox(
        Inches(1), Inches(4.5), Inches(8), Inches(2)
    )
    cta_frame = cta_box.text_frame
    cta_frame.text = "行动方式\n\n🎯 立即到店报名\n📱 关注视频号：一诺深海"
    cta_para = cta_frame.paragraphs[0]
    cta_para.font.size = Pt(24)
    cta_para.font.bold = True
    cta_para.font.color.rgb = COLOR_WHITE
    cta_para.alignment = PP_ALIGN.CENTER
    cta_frame.paragraphs[1].font.size = Pt(18)
    cta_frame.paragraphs[1].font.color.rgb = COLOR_VIBRANT_ORANGE
    cta_frame.paragraphs[2].font.size = Pt(18)
    cta_frame.paragraphs[2].font.color.rgb = COLOR_VIBRANT_ORANGE

    # 品牌信息
    brand_box = slide.shapes.add_textbox(
        Inches(1), Inches(6.8), Inches(8), Inches(0.8)
    )
    brand_frame = brand_box.text_frame
    brand_frame.text = "一诺深海 | 让每个家庭都能享受深海健康美味"
    brand_para = brand_frame.paragraphs[0]
    brand_para.font.size = Pt(18)
    brand_para.font.color.rgb = COLOR_WHITE
    brand_para.alignment = PP_ALIGN.CENTER

def main():
    """生成PPT"""
    print("正在生成PPT...")

    # 创建演示文稿
    prs = Presentation()
    prs.slide_width = Inches(10)
    prs.slide_height = Inches(7.5)

    # 添加幻灯片
    add_cover_slide(prs)
    add_market_insight_slide(prs)
    add_brand_vision_slide(prs)
    add_value_proposition_slide(prs)
    add_mechanism_slide(prs)
    add_reward_slide(prs)
    add_summary_slide(prs)

    # 保存文件
    output_path = "/workspace/projects/轻享深海鲜_MKT方案.pptx"
    prs.save(output_path)

    print(f"✅ PPT已生成：{output_path}")
    print(f"📊 共 {len(prs.slides)} 页")

    return output_path

if __name__ == "__main__":
    main()
