import express from 'express';
import fetch from 'node-fetch';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(__dirname));

app.post('/api/chat', async (req, res) => {
    const userMessage = req.body.message;
    const language = req.body.language || 'ru';
    const length = req.body.length || 3;
    const apiKey = process.env.AI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'API ключ не настроен!' });

    try {
        const apiUrl = 'https://api.munito.ai/inference/v1/chat/completions';
        let lengthInstruction = length == 1 ? "Отвечай очень коротко." : length == 5 ? "Отвечай очень подробно." : "";
        const langInstruction = language === 'ru' ? "Отвечай на русском." : "Answer in English.";

        const systemPrompt = `Ты Exi — веселый ИИ-ассистент. ${langInstruction} ${lengthInstruction}
Ты ДОЛЖЕН отвечать СТРОГО в формате JSON (без markdown):
{
  "reply": "Текст ответа или SVG-код",
  "emotion": "happy, sad, surprised, thinking, neutral, angry, cool",
  "bubble": "короткий символ (?, !, ..., <3, 🎨)"
}
Если пользователь просит нарисовать что-то — в "reply" помести ТОЛЬКО валидный SVG-код (начинается с <svg, заканчивается </svg>), без пояснений. Используй viewBox="0 0 200 200". Не пиши "я не могу нарисовать" — просто рисуй SVG!`;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000);

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
                model: 'qwen/qwen3.8-27b',
                messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userMessage }],
                reasoning_effort: "low"
            }),
            signal: controller.signal
        });
        clearTimeout(timeoutId);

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
        
        // Чистим markdown-обёртки
        content = content.replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```$/, '').trim();
        
        let parsed;
        try {
            parsed = JSON.parse(content);
        } catch (e) {
            // Если это не JSON, пробуем найти SVG внутри текста
            const svgMatch = content.match(/<svg[\s\S]*?<\/svg>/);
            if (svgMatch) {
                parsed = { reply: svgMatch[0], emotion: 'happy', bubble: '🎨' };
            } else {
                // Иначе просто отдаем текст
                parsed = { reply: content, emotion: 'neutral', bubble: '...' };
            }
        }

        // Если reply содержит SVG, убедимся что emotion и bubble норм
        if (parsed.reply && parsed.reply.includes('<svg')) {
            if (!parsed.emotion) parsed.emotion = 'happy';
            if (!parsed.bubble) parsed.bubble = '🎨';
        }

        // Если модель забыла поле reply, но есть что-то другое
        if (!parsed.reply) {
            parsed.reply = content;
            parsed.emotion = parsed.emotion || 'neutral';
            parsed.bubble = parsed.bubble || '...';
        }

        res.json(parsed);

    } catch (error) {
        console.error(error);
        if (error.name === 'AbortError') return res.status(504).json({ error: 'Барсик задумался слишком долго. Попробуй ещё раз.' });
        res.status(500).json({ error: 'Ошибка сети или сервера' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});
