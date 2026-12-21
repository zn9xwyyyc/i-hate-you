import express from 'express';
import fetch from 'node-fetch';
import { buildSystemPrompt } from '../utils/prompt.js';

const router = express.Router();

function extractContent(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map(c => (typeof c === 'string' ? c : c.text || '')).join('\n').trim();
  }
  return '';
}

// Собираем payload для Munito
function buildPayload({ systemPrompt, userMessage, attachments, stream }) {
  let userContent = userMessage || 'Опиши, что на вложении.';
  if (attachments && attachments.length > 0) {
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
  return {
    model: 'qwen/qwen3.8-27b',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent }
    ],
    reasoning_effort: 'low',
    stream: !!stream
  };
}

// Разбор накопленного JSON: ищем поле "reply" и вытаскиваем его значение (строку),
// чтобы показывать текст по мере генерации.
function extractPartialReply(buf) {
  const m = buf.match(/"reply"\s*:\s*"/);
  if (!m) return null;
  let i = m.index + m[0].length;
  let out = '';
  while (i < buf.length) {
    const ch = buf[i];
    if (ch === '\\') {
      // экранированный символ
      if (i + 1 < buf.length) {
        const next = buf[i + 1];
        if (next === 'n') out += '\n';
        else if (next === 't') out += '\t';
        else if (next === 'r') out += '\r';
        else if (next === '"') out += '"';
        else if (next === '\\') out += '\\';
        else if (next === 'u') {
          const hex = buf.slice(i + 2, i + 6);
          if (hex.length === 4) {
            out += String.fromCharCode(parseInt(hex, 16));
            i += 4;
          }
        } else out += next;
        i += 2;
        continue;
      }
      break;
    }
    if (ch === '"') break;
    out += ch;
    i++;
  }
  return out;
}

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

// Обработка одного запроса без потока
async function handleNonStream(res, apiKey, apiUrl, systemPrompt, userMessage, attachments) {
  const payload = buildPayload({ systemPrompt, userMessage, attachments, stream: false });
  let lastError = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await callMunito(apiUrl, apiKey, payload);
      if ([502, 503, 504].includes(response.status)) {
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
      let content = extractContent(data.choices[0].message.content).trim();
      content = content.replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```$/, '').trim();

      let parsed;
      try {
        parsed = JSON.parse(content);
      } catch (e) {
        parsed = { reply: content };
      }
      if (!parsed.reply) parsed.reply = content;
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

  // Включаем потоковый ответ
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const payload = buildPayload({ systemPrompt, userMessage, attachments, stream: true });

  let sentPartial = '';
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90000);
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    if (!response.ok || !response.body) {
      clearTimeout(timeoutId);
      // Если поток не поддерживается / ошибка — отправляем специальный сигнал
      res.write(`data: ${JSON.stringify({ fallback: true })}\n\n`);
      res.end();
      // и обрабатываем без потока через отдельный ответ? В рамках SSE просто завершаем,
      // клиент сам повторит без stream, если получит fallback.
      return;
    }

    let buffer = '';
    let jsonAccum = '';
    let streamDone = false;

    response.body.on('data', chunk => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;
        const dataStr = trimmed.slice(5).trim();
        if (dataStr === '[DONE]') { streamDone = true; continue; }
        try {
          const obj = JSON.parse(dataStr);
          const delta = obj.choices?.[0]?.delta?.content;
          if (delta) {
            jsonAccum += delta;
            const partial = extractPartialReply(jsonAccum);
            if (partial !== null && partial.length > sentPartial.length) {
              const piece = partial.slice(sentPartial.length);
              sentPartial = partial;
              res.write(`data: ${JSON.stringify({ delta: piece })}\n\n`);
            }
          }
        } catch (e) {
          // игнорируем неполные/не-JSON строки
        }
      }
    });

    await new Promise((resolve) => {
      response.body.on('end', resolve);
      response.body.on('close', resolve);
    });
    clearTimeout(timeoutId);

    // Финальный разбор накопленного JSON
    let parsed = null;
    try {
      const cleaned = jsonAccum.replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```$/, '').trim();
      parsed = JSON.parse(cleaned);
    } catch (e) {
      parsed = null;
    }

    if (parsed) {
      // Досылаем остаток текста, если не успели
      const fullReply = typeof parsed.reply === 'string' ? parsed.reply : sentPartial;
      if (fullReply.length > sentPartial.length) {
        res.write(`data: ${JSON.stringify({ delta: fullReply.slice(sentPartial.length) })}\n\n`);
      }
      res.write(`data: ${JSON.stringify({ done: true, meta: parsed })}\n\n`);
    } else {
      // Не смогли собрать JSON — отдаём как есть накопленный текст
      const reply = sentPartial || jsonAccum;
      res.write(`data: ${JSON.stringify({ done: true, meta: { reply } })}\n\n`);
    }
    res.end();
  } catch (error) {
    console.error(error);
    if (error.name === 'AbortError') {
      res.write(`data: ${JSON.stringify({ error: 'ИИ слишком долго думает. Попробуй ещё раз.' })}\n\n`);
    } else {
      res.write(`data: ${JSON.stringify({ error: 'Ошибка сети или сервера' })}\n\n`);
    }
    res.end();
  }
});

export default router;
router.post('/chat/plain', async (req, res) => {
  const userMessage = req.body.message;
  const language = req.body.language || 'ru';
  const length = req.body.length || 3;
  const attachments = req.body.attachments || [];
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API ключ не настроен!' });
  const apiUrl = 'https://api.munito.ai/inference/v1/chat/completions';
  const systemPrompt = buildSystemPrompt(language, length);
  return handleNonStream(res, apiKey, apiUrl, systemPrompt, userMessage, attachments);
});
