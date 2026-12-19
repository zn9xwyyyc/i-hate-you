import express from 'express';
import fetch from 'node-fetch';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// --- CORS: разрешаем запросы с GitHub Pages и других доменов ---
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

    if (!apiKey) {
        return res.status(500).json({ error: 'API ключ не настроен!' });
    }

    try {
        const apiUrl = 'https://api.munito.ai/inference/v1/chat/completions';

        let lengthInstruction = length == 1 ? "Отвечай очень коротко." : length == 5 ? "Отвечай очень подробно." : "";
        const langInstruction = language === 'ru' ? "Отвечай на русском." : "Answer in English.";

        const systemPrompt = `Ты Exi — ИИ-ассистент. ${langInstruction} ${lengthInstruction}
Ты ДОЛЖЕН возвращать ответ СТРОГО в формате JSON (без markdown-обёрток, без \`\`\`json):
{
  "reply": "Твой текстовый ответ здесь",
  "emotion": "одно из: happy, sad, surprised, thinking, neutral, angry, cool",
  "bubble": "короткий символ или текст над шариком (например: !, ?, ..., <3, Zzz, ...)"
}
Если пользователь просит нарисовать что-то (например: "нарисуй кота", "нарисуй дом", "нарисуй график"), помести в поле "reply" ТОЛЬКО валидный SVG-код (начинающийся с <svg и заканчивающийся </svg>), без лишних слов и без markdown. Используй viewBox="0 0 200 200", примитивы circle, rect, path, line, polygon. В поле "emotion" выбери "happy", "bubble" — "🎨".`;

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
                reasoning_effort: "low"
            })
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            if (response.status === 429) return res.status(429).json({ error: 'Лимит запросов. Подожди.' });
            return res.status(response.status).json({ error: `Ошибка API: ${response.status}`, details: errData });
        }

        const data = await response.json();

        if (data.choices && data.choices[0] && data.choices[0].message) {
            let content = data.choices[0].message.content.trim();

            content = content.replace(/^```json\n?/, '').replace(/^```\n?/, '').replace(/```$/, '').trim();

            try {
                const parsed = JSON.parse(content);
                res.json(parsed);
            } catch (parseError) {
                console.error("JSON parse error, raw content:", content);
                res.json({
                    reply: content,
                    emotion: "neutral",
                    bubble: "..."
                });
            }
        } else {
            res.status(500).json({ error: 'Неизвестный ответ от API' });
        }

    } catch (error) {
        console.error(error);
        if (error.name === 'AbortError') {
            return res.status(504).json({ error: 'ИИ слишком долго думает. Попробуй ещё раз.' });
        }
        res.status(500).json({ error: 'Ошибка сети или сервера' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});
