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
    const apiKey = process.env.AI_API_KEY; 

    if (!apiKey) {
        return res.status(500).json({ error: 'API ключ не настроен на сервере!' });
    }

    try {
        // ВНИМАНИЕ: Замени URL на тот, который указан в документации Munito AI
        const apiUrl = 'https://api.munito.ai/inference/v1/chat/completions'; 
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'qwen/qwen3.8-27b', // Замени на правильное название модели, если нужно
                messages: [{ role: 'user', content: userMessage }]
            })
        });

        const data = await response.json();
        
        if (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) {
    res.json({ reply: data.choices[0].message.content });
} else {
    // Выводим полный ответ для диагностики
    res.status(500).json({ 
        error: 'Неизвестный ответ от API', 
        details: data,
        rawChoices: data.choices ? JSON.stringify(data.choices) : 'no choices field'
    });
}

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при запросе к ИИ' });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});
