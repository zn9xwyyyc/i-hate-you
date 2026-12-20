import express from 'express';
import fetch from 'node-fetch';
import FormData from 'form-data';
import { buildSystemPrompt } from '../utils/prompt.js';

const router = express.Router();

async function callMunito(apiUrl, apiKey, payload) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 90000);
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    return response;
  } catch (e) {
    clearTimeout(timeoutId);
    throw e;
  }
}

function extractContent(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map(c => (typeof c === 'string' ? c : c.text || '')).join('\n').trim();
  }
  return '';
}

router.post('/chat', async (req, res) => {
  const userMessage = req.body.message;
  const language = req.body.language || 'ru';
  const length = req.body.length || 3;
  const attachments = req.body.attachments || [];
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API ключ не настроен!' });

  const apiUrl = 'https://api.munito.ai/inference/v1/chat/completions';
  const systemPrompt = buildSystemPrompt(language, length);

  let userContent = userMessage || 'Опиши, что на вложении.';
  if (attachments.length > 0) {
    const parts = [];
    if (userMessage) parts.push({ type: 'text', text: userMessage });
    for (const att of attachments) {
      if (att.type === 'image') {
        parts.push({ type: 'image_url', image_url: { url: att.dataUrl } });
      } else if (att.type === 'video') {
        parts.push({ type: 'video_url', video_url: { url: att.dataUrl } });
      }
    }
    userContent = parts;
  }

  const payload = {
    model: 'qwen/qwen3.8-27b',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent }
    ],
    reasoning_effort: 'low'
  };

  let lastError = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await callMunito(apiUrl, apiKey, payload);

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

      let content = extractContent(data.choices[0].message.content);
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

// --- РАСПОЗНАВАНИЕ РЕЧИ ---
router.post('/transcribe', async (req, res) => {
  const { audioBase64, language } = req.body;
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API ключ не настроен!' });
  if (!audioBase64) return res.status(400).json({ error: 'Нет аудио' });

  try {
    const base64Data = audioBase64.replace(/^data:audio\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    const form = new FormData();
    form.append('file', buffer, { filename: 'audio.webm', contentType: 'audio/webm' });
    form.append('model', 'google/gemma-4-12b');
    if (language) form.append('language', language);

    const response = await fetch('https://api.munito.ai/inference/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        ...form.getHeaders()
      },
      body: form
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: `Ошибка STT: ${response.status}`, details: err });
    }

    const data = await response.json();
    res.json({ text: data.text });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Ошибка при распознавании речи' });
  }
});

export default router;
