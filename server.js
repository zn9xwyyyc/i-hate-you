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
        return res.status(500).json({ error: 'API ключ не настроен на сервере!' });
    }

    try {
        const apiUrl = 'https://api.munito.ai/inference/v1/chat/completions'; 
        
        let lengthInstruction = "";
        if (length == 1) lengthInstruction = "Отвечай максимально коротко, буквально 1-2 предложения.";
        else if (length == 2) lengthInstruction = "Отвечай кратко, без лишних деталей.";
        else if (length == 4) lengthInstruction = "Отвечай подробно, раскрывай тему.";
        else if (length == 5) lengthInstruction = "Отвечай максимально подробно, как можно более развернуто.";

        const langInstruction = language === 'ru' ? "Отвечай строго на русском языке." : "Answer strictly in English.";

        const systemPrompt = `Ты - Exi, полезный ИИ-ассистент. ${langInstruction} ${lengthInstruction} Если пользователь просит решить математическую задачу, распознанную с рисунка, исправь возможные ошибки распознавания (например, если написано {+1, скорее всего имелось в виду 1+1) и реши её.`;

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
            })
        });

        const data = await response.json();
        
        if (data.choices && data.choices[0] && data.choices[0].message) {
            res.json({ reply: data.choices[0].message.content });
        } else {
            res.status(500).json({ error: 'Неизвестный ответ от API', details: data });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при запросе к ИИ' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});
