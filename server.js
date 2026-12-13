import express from 'express';
import fetch from 'node-fetch';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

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
        const systemPrompt = `Ты Exi. ${langInstruction} ${lengthInstruction}`;

        // Добавляем таймаут (30 секунд), чтобы не висеть вечно
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);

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
                ]
            }),
            signal: controller.signal // Передаём сигнал для отмены
        });
        
        clearTimeout(timeoutId);

        // Если Munito вернул ошибку (например, 429 лимит или 503 перегрузка)
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            let errorMsg = `Ошибка API: ${response.status}`;
            
            if (response.status === 429) {
                errorMsg = 'Слишком много запросов! Подожди минуту или проверь лимиты в Munito.';
            } else if (response.status === 503) {
                errorMsg = 'Munito перегружен. Попробуй позже.';
            } else if (errorData.error && errorData.error.message) {
                errorMsg = errorData.error.message;
            }
            
            return res.status(response.status).json({ error: errorMsg });
        }

        const data = await response.json();
        
        if (data.choices && data.choices[0] && data.choices[0].message) {
            res.json({ reply: data.choices[0].message.content });
        } else {
            res.status(500).json({ error: 'Неизвестный формат ответа от API' });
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
