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

        const systemPrompt = `Ты Exi — ИИ-ассистент с питомцем Барсиком (круг с глазами). ${langInstruction} ${lengthInstruction}
Ты ДОЛЖЕН отвечать СТРОГО в формате JSON:
{
  "reply": "Текст ответа",
  "emotion": "happy, sad, surprised, thinking, neutral, angry, cool",
  "emotion_sequence": ["happy","sad"],
  "pet_action": "jump, move_left, move_right, move_up, move_down, spin, hide, show, none",
  "draw": [ { "type": "line", "x1": 10, "y1": 20, "x2": 100, "y2": 80, "color": "#ff0000", "width": 3 } ]
}
ПРАВИЛА:
- Барсик полностью независим. Ты можешь управлять им через "pet_action" и "emotion".
- Если пользователь просит показать эмоции — верни "emotion_sequence" со всеми 7 эмоциями.
- Если просит нарисовать — заполни "draw" (line, circle, rect, arc, координаты 0..100).
- Если просит Барсика что-то сделать (прыгнуть, убежать, спрятаться) — используй "pet_action".
- Никогда не пиши "я не могу" — просто делай.`;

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
        content = content.replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```$/, '').trim();

        let parsed;
        try {
            parsed = JSON.parse(content);
        } catch (e) {
            parsed = { reply: content, emotion: 'neutral', emotion_sequence: [], pet_action: 'none', draw: [] };
        }

        if (!parsed.reply) parsed.reply = content;
        if (!parsed.emotion) parsed.emotion = 'neutral';
        if (!parsed.emotion_sequence) parsed.emotion_sequence = [];
        if (!parsed.pet_action) parsed.pet_action = 'none';
        if (!parsed.draw) parsed.draw = [];

        res.json(parsed);
    } catch (error) {
        console.error(error);
        if (error.name === 'AbortError') return res.status(504).json({ error: 'ИИ слишком долго думает. Попробуй ещё раз.' });
        res.status(500).json({ error: 'Ошибка сети или сервера' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});
