import { Router } from 'express';
import OpenAI from 'openai';
import { getApiKeyFromSettings } from './settings.js';

export default function createOcrRouter(dataDir: string) {
  const router = Router();

  let client: OpenAI | null = null;
  let lastApiKey = '';

  function getClient(): OpenAI {
    const apiKey = getApiKeyFromSettings(dataDir) || process.env.OPENAI_API_KEY || '';
    if (!client || apiKey !== lastApiKey) {
      client = new OpenAI({ apiKey });
      lastApiKey = apiKey;
    }
    return client;
  }

  router.post('/ocr', async (req, res) => {
    try {
      const apiKey = getApiKeyFromSettings(dataDir) || process.env.OPENAI_API_KEY || '';
      if (!apiKey) {
        res.status(400).json({
          success: false,
          error: '尚未設定 OpenAI API Key，請先在頁面上方輸入並儲存。',
        });
        return;
      }

      const { imageBase64, mediaType } = req.body;

      if (!imageBase64 || !mediaType) {
        res.status(400).json({
          success: false,
          error: 'Missing imageBase64 or mediaType',
        });
        return;
      }

      const dataUrl = `data:${mediaType};base64,${imageBase64}`;

      const completion = await getClient().chat.completions.create({
        model: 'gpt-4o',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: { url: dataUrl },
              },
              {
                type: 'text',
                text: `請從這張名片圖片中提取所有資訊，並以 JSON 格式回傳，欄位如下：
{
  "name": "",
  "title": "",
  "company": "",
  "phone": "",
  "email": "",
  "website": "",
  "address": "",
  "otherInfo": ""
}
規則：
- 如果某個欄位在名片上找不到，請使用空字串
- 如果有多個電話號碼，用 " / " 分隔
- 只回傳 JSON 物件，不要有其他文字`,
              },
            ],
          },
        ],
      });

      const rawText = completion.choices[0]?.message?.content?.trim();
      if (!rawText) {
        throw new Error('No text response from OpenAI');
      }

      const jsonString = rawText.replace(/^```json?\s*\n?/, '').replace(/\n?```\s*$/, '');
      const extractedData = JSON.parse(jsonString);

      res.json({ success: true, data: extractedData });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'OCR processing failed';
      console.error('OCR error:', error);
      res.status(500).json({ success: false, error: message });
    }
  });

  return router;
}
