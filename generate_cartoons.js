const { ImageGenerationClient, Config } = require('coze-coding-dev-sdk');
const axios = require('axios');
const fs = require('fs').promises;

const config = new Config();
const client = new ImageGenerationClient(config);

const referenceImage = "https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F6803c11e595403a2e7c26248120b910.jpg&nonce=34b00f2e-f99a-447d-83f2-602618fecc08&project_id=7611023759809577003&sign=cbd010aa5b698943f5aab083bcaa344184cbf3a7a1d0039f9972dce72750317f";

const prompts = [
  "Create a cute cartoon style illustration of a young man with short dark hair, wearing black-framed glasses, and a white lab coat over a black t-shirt. He is standing and holding a black serving tray with food. Friendly smile, bright colors, anime-inspired style.",
  "Create a cute cartoon style illustration of a middle-aged woman with dark hair neatly styled back, wearing black-framed glasses and a white lab coat over a white t-shirt. Calm and composed expression, bright colors, anime-inspired style.",
  "Create a cute cartoon style illustration of a young woman with short dark hair, wearing thin-framed glasses and a white lab coat over a dark t-shirt. Shy gentle smile, bright colors, anime-inspired style.",
  "Create a cute cartoon style illustration of a middle-aged man with short buzz cut hair, wearing a professional white chef uniform with gold buttons, black apron, and a small lapel microphone. He is holding a small frying basket with food. Stern but kind expression, bright colors, anime-inspired style."
];

async function downloadImage(url, filepath) {
  const response = await axios.get(url, { responseType: 'arraybuffer' });
  await fs.writeFile(filepath, response.data);
}

async function generateCartoons() {
  console.log('开始生成卡通形象...');

  for (let i = 0; i < prompts.length; i++) {
    console.log(`正在生成第 ${i + 1} 个卡通形象...`);

    try {
      const response = await client.generate({
        prompt: prompts[i],
        image: referenceImage,
        size: '2K',
        watermark: false
      });

      const helper = client.getResponseHelper(response);

      if (helper.success && helper.imageUrls.length > 0) {
        const outputPath = `/tmp/person${i + 1}_cartoon.png`;
        await downloadImage(helper.imageUrls[0], outputPath);
        console.log(`✓ 第 ${i + 1} 个卡通形象生成成功: ${outputPath}`);
        console.log(`  图片URL: ${helper.imageUrls[0]}`);
      } else {
        console.error(`✗ 第 ${i + 1} 个卡通形象生成失败:`, helper.errorMessages);
      }
    } catch (error) {
      console.error(`✗ 第 ${i + 1} 个卡通形象生成出错:`, error.message);
    }
  }

  console.log('\n所有卡通形象生成完成！');
}

generateCartoons().catch(console.error);
