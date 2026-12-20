import express from 'express';
import fetch from 'node-fetch';

const router = express.Router();

router.post('/vision', async (req, res) => {
  const { image, question } = req.body;
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API ключ не настроен!' });
  if (!image) return res.status(400).json({ error: 'Нет изображения' });

  const apiUrl = 'https://api.munito.ai/inference/v1/chat/completions';
  const model = 'google/gemma-4-12b';

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: question || 'Опиши, что на этом изображении.' },
              { type: 'image_url', image_url: { url: image } }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: `Ошибка Vision API: ${response.status}`, details: err });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || 'Не удалось получить ответ.';
    res.json({ reply });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Ошибка при запросе к Gemma' });
  }
});

export default router;
