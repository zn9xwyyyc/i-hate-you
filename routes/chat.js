import express from 'express';
import fetch from 'node-fetch';
import { buildSystemPrompt } from '../utils/prompt.js';

const router = express.Router();

async function callMunito(apiUrl, apiKey, systemPrompt, userMessage) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000);

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'qwen/qwen3.8-27b',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        reasoning_effort: 'low'
      }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    return response;
  } catch (e) {
    clearTimeout(timeoutId);
    throw e;
  }
}

router.post('/chat', async (req, res) => {
  const userMessage = req.body.message;
  const language = req.body.language || 'ru';
  const length = req.body.length || 3;
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API ключ не настроен!' });

  const apiUrl = 'https://api.munito.ai/inference/v1/chat/completions';
  const systemPrompt = buildSystemPrompt(language, length);

  let lastError = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await callMunito(apiUrl, apiKey, systemPrompt, userMessage);

      if (response.status === 502 || response.status === 503 || response.status === 504) {
        lastError = `Ошибка API: ${response.status}`;
        await new Promise(r => setTimeout(r, 1500 * attempt));
        continue;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        if (response.status === 429) return res.status(429).json({ error: 'Лимит запросов. Подожди.' });
        return res.status(response.status).json({ error: `Ошибка API: ${response.status}`, details: errData });
      }

      const data = await response.json();
      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        return res.status(500).json({ error: 'Неизвестный ответ от API' });
      }

      let content = data.choices[0].message.content.trim();
      content = content.replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```$/, '').trim();

      let parsed;
      try {
        parsed = JSON.parse(content);
      } catch (e) {
        parsed = {
          reply: content,
          emotion: 'neutral',
          emotion_sequence: [],
          pet_action: 'none',
          pet_style: null,
          message_action: 'none',
          ui_action: 'none',
          draw: [],
          animation: [],
          actions: []
        };
      }

      if (!parsed.reply) parsed.reply = content;
      if (!parsed.emotion) parsed.emotion = 'neutral';
      if (!parsed.emotion_sequence) parsed.emotion_sequence = [];
      if (!parsed.pet_action) parsed.pet_action = 'none';
      if (!parsed.pet_style) parsed.pet_style = null;
      if (!parsed.message_action) parsed.message_action = 'none';
      if (!parsed.ui_action) parsed.ui_action = 'none';
      if (!parsed.draw) parsed.draw = [];
      if (!parsed.animation) parsed.animation = [];
      if (!parsed.actions) parsed.actions = [];

      return res.json(parsed);
    } catch (error) {
      lastError = error.message;
      if (error.name === 'AbortError') {
        return res.status(504).json({ error: 'ИИ слишком долго думает. Попробуй ещё раз.' });
      }
      if (attempt < 3) await new Promise(r => setTimeout(r, 1500 * attempt));
    }
  }

  res.status(502).json({ error: 'Munito временно недоступен. Попробуй чуть позже.', details: lastError });
});

export default router;
