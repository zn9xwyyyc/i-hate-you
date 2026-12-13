<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>exi.ai</title>
    <!-- Шрифты -->
    <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Comic+Neue:wght@700&family=Roboto+Mono:wght@400;700&family=Montserrat:wght@400;700&family=Playfair+Display:ital@0;1&family=Caveat:wght@400;700&family=Lobster&family=Inter:wght@400;700&family=Orbitron:wght@400;700&family=Rubik+Mono+One&display=swap" rel="stylesheet">
    
    <!-- MathJax для формул -->
    <script>
        MathJax = { tex: { inlineMath: [['$', '$'], ['\\(', '\\)']] }, svg: { fontCache: 'global' } };
    </script>
    <script id="MathJax-script" async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>

    <!-- Tesseract.js для распознавания рисунков -->
    <script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>

    <style>
        :root {
            --bg-color: #1e1e1e;
            --sidebar-bg: #252526;
            --chat-bg: #1e1e1e;
            --text-color: #ffffff;
            --user-msg-bg: #007bff;
            --ai-msg-bg: #333333;
            --btn-bg: #007bff;
            --font-family: 'Inter', sans-serif;
            --font-size: 16px;
            --border-radius: 8px;
            --gear-color: #888888;
            --pet-color: #ffaa00;
            --pet-size: 60px;
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { 
            font-family: var(--font-family); 
            background-color: var(--bg-color); 
            color: var(--text-color); 
            display: flex; 
            height: 100vh; 
            overflow: hidden; 
            transition: all 0.3s ease;
            font-size: var(--font-size);
        }

        /* --- ЛЕВАЯ ПАНЕЛЬ --- */
        #sidebar {
            width: 280px;
            background-color: var(--sidebar-bg);
            border-right: 1px solid #333;
            display: flex;
            flex-direction: column;
            padding: 10px;
            position: relative;
        }
        #sidebar h2 {
            font-size: 20px;
            margin-bottom: 15px;
            font-family: 'Orbitron', sans-serif;
            color: var(--btn-bg);
            text-align: center;
        }
        #new-chat-btn {
            padding: 10px;
            background-color: transparent;
            border: 1px solid var(--text-color);
            color: var(--text-color);
            border-radius: var(--border-radius);
            cursor: pointer;
            margin-bottom: 15px;
            text-align: left;
            font-size: 14px;
            transition: background 0.2s;
        }
        #new-chat-btn:hover { background-color: rgba(255,255,255,0.1); }
        
        #chat-list {
            flex: 1;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 5px;
        }
        .chat-item-container {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 8px 10px;
            border-radius: var(--border-radius);
            cursor: pointer;
            transition: background 0.2s;
        }
        .chat-item-container:hover { background-color: rgba(255,255,255,0.1); }
        .chat-item-container.active { background-color: rgba(255,255,255,0.2); }
        .chat-item-text {
            font-size: 14px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            flex: 1;
        }
        .delete-chat-btn {
            background: transparent;
            border: none;
            color: #ff5555;
            cursor: pointer;
            font-size: 16px;
            display: none;
        }
        .chat-item-container:hover .delete-chat-btn { display: block; }

        .bottom-tools {
            display: flex;
            gap: 10px;
            padding: 10px;
            border-top: 1px solid #333;
            align-items: center;
            justify-content: space-around;
        }
        .tool-btn {
            background: transparent;
            border: none;
            cursor: pointer;
            width: 30px;
            height: 30px;
            fill: var(--gear-color);
            transition: transform 0.2s;
        }
        .tool-btn:hover { transform: scale(1.1); }
        .tool-btn.active { fill: var(--btn-bg); }

        /* --- ЦЕНТРАЛЬНАЯ ЧАСТЬ --- */
        #main-content {
            flex: 1;
            display: flex;
            flex-direction: column;
            background-color: var(--chat-bg);
            position: relative;
        }
        
        #top-bar {
            padding: 15px 20px;
            font-family: 'Orbitron', sans-serif;
            font-size: 24px;
            font-weight: bold;
            color: var(--btn-bg);
            border-bottom: 1px solid #333;
            text-align: center;
            letter-spacing: 2px;
        }

        #chat-container {
            flex: 1;
            overflow-y: auto;
            padding: 20px;
            display: flex;
            flex-direction: column;
            gap: 20px;
            padding-bottom: 100px;
        }
        .message {
            max-width: 80%;
            padding: 12px 16px;
            border-radius: var(--border-radius);
            line-height: 1.6;
            position: relative;
            overflow-wrap: break-word;
        }
        .message.user {
            background-color: var(--user-msg-bg);
            color: #fff;
            align-self: flex-end;
            border-bottom-right-radius: 2px;
        }
        .message.ai {
            background-color: var(--ai-msg-bg);
            color: var(--text-color);
            align-self: flex-start;
            border-bottom-left-radius: 2px;
        }

        /* Индикатор загрузки (Точки) */
        .typing-dots { display: flex; gap: 4px; align-items: center; height: 20px; }
        .typing-dots span {
            width: 8px; height: 8px; background-color: var(--text-color);
            border-radius: 50%; animation: bounce 1.4s infinite ease-in-out both;
        }
        .typing-dots span:nth-child(1) { animation-delay: -0.32s; }
        .typing-dots span:nth-child(2) { animation-delay: -0.16s; }
        @keyframes bounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1); } }

        /* АНИМАЦИИ ТЕКСТА */
        .anim-fade { animation: fadeIn 0.5s ease forwards; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .anim-drop { opacity: 0; animation: dropIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        @keyframes dropIn { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
        .anim-fly-left { opacity: 0; animation: flyLeft 0.5s ease forwards; }
        @keyframes flyLeft { from { opacity: 0; transform: translateX(-100px); } to { opacity: 1; transform: translateX(0); } }
        .anim-fly-right { opacity: 0; animation: flyRight 0.5s ease forwards; }
        @keyframes flyRight { from { opacity: 0; transform: translateX(100px); } to { opacity: 1; transform: translateX(0); } }
        .anim-glitch { animation: glitch 0.2s linear infinite; }
        @keyframes glitch { 
            0% { transform: translate(0); } 20% { transform: translate(-2px, 2px); }
            40% { transform: translate(-2px, -2px); } 60% { transform: translate(2px, 2px); }
            80% { transform: translate(2px, -2px); } 100% { transform: translate(0); }
        }

        /* --- ПОЛЕ ВВОДА --- */
        #input-area {
            padding: 20px;
            display: flex;
            gap: 10px;
            background: linear-gradient(to top, var(--bg-color) 80%, transparent);
            position: absolute;
            bottom: 0; left: 0; right: 0;
            z-index: 10;
        }
        #user-input {
            flex: 1;
            padding: 15px;
            border-radius: var(--border-radius);
            border: 1px solid #444;
            background-color: var(--sidebar-bg);
            color: var(--text-color);
            font-family: var(--font-family);
            font-size: var(--font-size);
            outline: none;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        }
        #send-btn {
            padding: 0 24px;
            border-radius: var(--border-radius);
            border: none;
            background-color: var(--btn-bg);
            color: #fff;
            cursor: pointer;
            font-weight: bold;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        }

        /* --- КАНВАС ДЛЯ РИСОВАНИЯ --- */
        #canvas-container {
            display: none;
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.9);
            z-index: 100;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }
        #canvas-container.active { display: flex; }
        #drawing-canvas {
            background: #fff;
            border-radius: 10px;
            cursor: crosshair;
            box-shadow: 0 0 20px rgba(255,255,255,0.2);
        }
        .canvas-controls { margin-top: 20px; display: flex; gap: 15px; }
        .canvas-btn {
            padding: 10px 20px; border-radius: 5px; border: none; cursor: pointer; font-size: 16px; font-weight: bold;
        }
        .canvas-btn.primary { background: var(--btn-bg); color: white; }
        .canvas-btn.secondary { background: #444; color: white; }

        /* --- ПИТОМЕЦ (ШАРИК) --- */
        #pet-container {
            position: absolute;
            bottom: 80px;
            right: 30px;
            width: var(--pet-size);
            height: var(--pet-size);
            z-index: 50;
            pointer-events: none; /* Отключаем перетаскивание */
            animation: float 3s ease-in-out infinite; /* Легкое парение */
        }
        @keyframes float {
            0% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
            100% { transform: translateY(0); }
        }
        .pet-body {
            width: 100%; height: 100%;
            background-color: var(--pet-color);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 10px rgba(0,0,0,0.5);
            transition: transform 0.3s;
        }
        .pet-face {
            font-size: calc(var(--pet-size) * 0.3); /* Размер лица зависит от размера шарика */
            font-weight: bold;
            color: #000;
            user-select: none;
        }
        .pet-bubble {
            position: absolute;
            top: -30px; left: 60%;
            background: white; color: black;
            padding: 4px 8px; border-radius: 10px;
            font-size: 14px; font-weight: bold;
            opacity: 0; transition: opacity 0.3s;
            transform: translateX(-50%);
        }
        .pet-bubble.show { opacity: 1; }
        
        /* Анимация подпрыгивания при ответе */
        .pet-jump { animation: jump 0.5s ease; }
        @keyframes jump {
            0% { transform: translateY(0); }
            50% { transform: translateY(-30px); }
            100% { transform: translateY(0); }
        }

        /* --- ОКНО НАСТРОЕК --- */
        #settings-modal {
            display: none;
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.8);
            justify-content: center;
            align-items: center;
            z-index: 1000;
        }
        .modal-content {
            background: #252526;
            padding: 20px;
            border-radius: var(--border-radius);
            width: 400px;
            max-height: 90vh;
            overflow-y: auto;
            border: 1px solid #444;
        }
        .modal-content h3 { margin-bottom: 15px; text-align: center; font-family: 'Orbitron', sans-serif;}
        
        .accordion {
            background-color: #333;
            color: white;
            cursor: pointer;
            padding: 10px;
            width: 100%;
            border: none;
            text-align: left;
            outline: none;
            font-size: 15px;
            transition: 0.4s;
            border-radius: 5px;
            margin-bottom: 5px;
        }
        .accordion:hover { background-color: #444; }
        .panel {
            padding: 0 18px;
            display: none;
            background-color: #252526;
            overflow: hidden;
            margin-bottom: 10px;
            border-left: 2px solid var(--btn-bg);
        }
        .panel.show { display: block; }
        .setting-group { margin: 10px 0; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; }
        .setting-group label { font-size: 14px; width: 100%; margin-bottom: 5px; color: #ccc; }
        .setting-group select, .setting-group input[type="range"], .setting-group input[type="text"] { width: 100%; padding: 8px; border-radius: 5px; border: 1px solid #555; background: #1e1e1e; color: white; }
        .setting-group input[type="color"] { border: none; background: transparent; cursor: pointer; width: 50px; height: 30px; }
        
        .close-btn { width: 100%; padding: 12px; background: var(--btn-bg); border: none; color: white; border-radius: 5px; cursor: pointer; margin-top: 15px; font-weight: bold; }
    </style>
</head>
<body>

    <div id="sidebar">
        <h2>exi.ai</h2>
        <button id="new-chat-btn">+ Новый чат</button>
        <div id="chat-list"></div>
        
        <!-- Нижние инструменты -->
        <div class="bottom-tools">
            <button id="draw-btn" class="tool-btn" title="Рисовать">
                <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
            </button>
            <button id="settings-btn" class="tool-btn" title="Настройки">
                <svg viewBox="0 0 24 24"><path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.06-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61 l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41 h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.73,8.87 C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.8,11.69,4.8,12s0.02,0.64,0.06,0.94l-2.03,1.58 c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54 c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.44-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96 c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.49-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6 s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z"/></svg>
            </button>
        </div>
    </div>

    <div id="main-content">
        <div id="top-bar">exi.ai</div>
        <div id="chat-container"></div>

        <!-- Питомец -->
        <div id="pet-container">
            <div class="pet-bubble" id="pet-bubble">?</div>
            <div class="pet-body">
                <div class="pet-face" id="pet-face">•_•</div>
            </div>
        </div>

        <div id="input-area">
            <input type="text" id="user-input" placeholder="Напиши сообщение..." autocomplete="off" />
            <button id="send-btn">Отправить</button>
        </div>

        <!-- Окно рисования -->
        <div id="canvas-container">
            <canvas id="drawing-canvas" width="600" height="400"></canvas>
            <div class="canvas-controls">
                <button class="canvas-btn secondary" id="clear-canvas">Очистить</button>
                <button class="canvas-btn secondary" id="close-canvas">Закрыть</button>
                <button class="canvas-btn primary" id="ask-canvas">Спросить ИИ</button>
            </div>
        </div>

        <!-- ОКНО НАСТРОЕК -->
        <div id="settings-modal">
            <div class="modal-content">
                <h3>Настройки Exi</h3>
                
                <button class="accordion">Параметры ИИ</button>
                <div class="panel show">
                    <div class="setting-group">
                        <label>Объем ответа (1-5)</label>
                        <input type="range" id="set-ai-length" min="1" max="5" step="1" value="3">
                        <span id="length-val" style="width:100%; text-align:right; color:#888;">3 - Средний</span>
                    </div>
                    <div class="setting-group">
                        <label>Язык ответа</label>
                        <select id="set-ai-lang">
                            <option value="ru">Русский</option>
                            <option value="en">English</option>
                        </select>
                    </div>
                </div>

                <button class="accordion">Текст и Шрифт</button>
                <div class="panel">
                    <div class="setting-group">
                        <label>Шрифт</label>
                        <select id="set-font">
                            <option value="'Inter', sans-serif">Inter</option>
                            <option value="'Press Start 2P', cursive">Minecraft</option>
                            <option value="'Comic Neue', cursive">Comic</option>
                            <option value="'Roboto Mono', monospace">Моноширинный</option>
                            <option value="'Montserrat', sans-serif">Montserrat</option>
                            <option value="'Playfair Display', serif">Playfair</option>
                            <option value="'Caveat', cursive">Caveat</option>
                            <option value="'Lobster', cursive">Lobster</option>
                            <option value="'Orbitron', sans-serif">Orbitron</option>
                            <option value="'Rubik Mono One', sans-serif">Rubik</option>
                        </select>
                    </div>
                    <div class="setting-group">
                        <label>Размер текста</label>
                        <input type="range" id="set-font-size" min="12" max="32" step="2" value="16">
                    </div>
                    <div class="setting-group">
                        <label>Анимация ответа</label>
                        <select id="set-anim">
                            <option value="type">Печатная машинка</option>
                            <option value="fade">Плавно</option>
                            <option value="drop">Падение</option>
                            <option value="fly-left">Влет слева</option>
                            <option value="fly-right">Влет справа</option>
                            <option value="glitch">Глитч</option>
                        </select>
                    </div>
                </div>

                <button class="accordion">Цвета</button>
                <div class="panel">
                    <div class="setting-group">
                        <label>Фон сайта</label>
                        <input type="color" id="set-bg" value="#1e1e1e">
                    </div>
                    <div class="setting-group">
                        <label>Панель</label>
                        <input type="color" id="set-sidebar" value="#252526">
                    </div>
                    <div class="setting-group">
                        <label>Цвет текста</label>
                        <input type="color" id="set-text" value="#ffffff">
                    </div>
                    <div class="setting-group">
                        <label>Цвет кнопок</label>
                        <input type="color" id="set-btn" value="#007bff">
                    </div>
                    <div class="setting-group">
                        <label>Цвет шестеренки</label>
                        <input type="color" id="set-gear" value="#888888">
                    </div>
                </div>

                <button class="accordion">Питомец</button>
                <div class="panel">
                    <div class="setting-group">
                        <label>Цвет шарика</label>
                        <input type="color" id="set-pet-color" value="#ffaa00">
                    </div>
                    <div class="setting-group">
                        <label>Размер шарика</label>
                        <input type="range" id="set-pet-size" min="40" max="150" step="10" value="60">
                    </div>
                </div>

                <button class="close-btn" id="close-settings">Сохранить и закрыть</button>
            </div>
        </div>
    </div>

    <script>
        // --- ЛОГИКА ЧАТА ---
        const chatContainer = document.getElementById('chat-container');
        const userInput = document.getElementById('user-input');
        const sendBtn = document.getElementById('send-btn');
        const chatList = document.getElementById('chat-list');
        const newChatBtn = document.getElementById('new-chat-btn');

        let currentChatId = Date.now().toString();
        let chats = JSON.parse(localStorage.getItem('my_ai_chats')) || {};

        function saveChats() {
            localStorage.setItem('my_ai_chats', JSON.stringify(chats));
            renderChatList();
        }

        function renderChatList() {
            chatList.innerHTML = '';
            Object.keys(chats).reverse().forEach(id => {
                const chat = chats[id];
                if (chat.messages.length === 0) return;
                
                const container = document.createElement('div');
                container.className = 'chat-item-container' + (id === currentChatId ? ' active' : '');
                
                const textSpan = document.createElement('span');
                textSpan.className = 'chat-item-text';
                const firstUserMsg = chat.messages.find(m => m.role === 'user');
                textSpan.textContent = firstUserMsg ? firstUserMsg.content.substring(0, 25) : 'Новый чат';
                textSpan.onclick = () => loadChat(id);

                const delBtn = document.createElement('button');
                delBtn.className = 'delete-chat-btn';
                delBtn.innerHTML = '🗑';
                delBtn.onclick = (e) => {
                    e.stopPropagation();
                    if(confirm('Удалить этот чат?')) {
                        delete chats[id];
                        if(currentChatId === id) {
                            if(Object.keys(chats).length > 0) {
                                loadChat(Object.keys(chats).pop());
                            } else {
                                newChatBtn.click();
                            }
                        }
                        saveChats();
                    }
                };

                container.appendChild(textSpan);
                container.appendChild(delBtn);
                chatList.appendChild(container);
            });
        }

        function loadChat(id) {
            currentChatId = id;
            chatContainer.innerHTML = '';
            renderChatList();
            if (chats[id]) {
                chats[id].messages.forEach(msg => {
                    appendMessageUI(msg.role, msg.content, false);
                });
            }
            if (window.MathJax) MathJax.typesetPromise();
        }

        newChatBtn.onclick = () => {
            currentChatId = Date.now().toString();
            chats[currentChatId] = { messages: [] };
            saveChats();
            chatContainer.innerHTML = '';
            userInput.focus();
        };

        // --- АНИМАЦИЯ ТЕКСТА ---
        let currentAnim = localStorage.getItem('my_ai_anim') || 'type';

        function appendMessageUI(role, text, animate = false) {
            const div = document.createElement('div');
            div.className = 'message ' + role;
            
            const isFormula = text.includes('$') || text.includes('\\(');

            if (role === 'ai' && animate) {
                if (isFormula) {
                    div.innerHTML = text;
                    chatContainer.appendChild(div);
                    if (window.MathJax) MathJax.typesetPromise([div]);
                } else {
                    div.innerHTML = '';
                    chatContainer.appendChild(div);
                    
                    if (currentAnim === 'type') {
                        let i = 0;
                        function typeWriter() {
                            if (i < text.length) {
                                div.textContent += text.charAt(i);
                                i++;
                                chatContainer.scrollTop = chatContainer.scrollHeight;
                                setTimeout(typeWriter, 10);
                            }
                        }
                        typeWriter();
                    } else {
                        div.textContent = text;
                        if (currentAnim === 'fade') div.classList.add('anim-fade');
                        if (currentAnim === 'drop') div.classList.add('anim-drop');
                        if (currentAnim === 'fly-left') div.classList.add('anim-fly-left');
                        if (currentAnim === 'fly-right') div.classList.add('anim-fly-right');
                        if (currentAnim === 'glitch') div.classList.add('anim-glitch');
                    }
                }
            } else {
                div.innerHTML = text;
                chatContainer.appendChild(div);
                if (isFormula && window.MathJax) MathJax.typesetPromise([div]);
                chatContainer.scrollTop = chatContainer.scrollHeight;
            }
        }

        // --- ПИТОМЕЦ (ТОЛЬКО АНИМАЦИИ) ---
        const petContainer = document.getElementById('pet-container');
        const petFace = document.getElementById('pet-face');
        const petBubble = document.getElementById('pet-bubble');

        function setPetState(state) {
            if (state === 'think') {
                petFace.textContent = 'O_O';
                petBubble.textContent = '?';
                petBubble.classList.add('show');
            } else if (state === 'answer') {
                petFace.textContent = '^_^';
                petBubble.textContent = '!';
                petBubble.classList.add('show');
                petContainer.classList.add('pet-jump'); // Подпрыгивает
            } else {
                petFace.textContent = '•_•';
                petBubble.classList.remove('show');
                petContainer.classList.remove('pet-jump');
            }
        }

        // --- ОТПРАВКА СООБЩЕНИЯ ---
        async function sendMessage(overrideText = null) {
            const text = overrideText || userInput.value.trim();
            if (!text) return;

            if (!chats[currentChatId]) chats[currentChatId] = { messages: [] };
            chats[currentChatId].messages.push({ role: 'user', content: text });
            saveChats();

            appendMessageUI('user', text);
            if(!overrideText) userInput.value = '';
            userInput.disabled = true;
            sendBtn.disabled = true;

            setPetState('think');

            // Индикатор загрузки
            const loadingDiv = document.createElement('div');
            loadingDiv.className = 'message ai';
            loadingDiv.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
            chatContainer.appendChild(loadingDiv);
            chatContainer.scrollTop = chatContainer.scrollHeight;

            // Получаем настройки ИИ
            const aiLength = localStorage.getItem('exi_ai_length') || '3';
            const aiLang = localStorage.getItem('exi_ai_lang') || 'ru';

            try {
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        message: text,
                        length: aiLength,
                        language: aiLang
                    })
                });
                const data = await response.json();
                
                loadingDiv.remove();

                if (data.reply) {
                    chats[currentChatId].messages.push({ role: 'ai', content: data.reply });
                    saveChats();
                    setPetState('answer');
                    appendMessageUI('ai', data.reply, true);
                    setTimeout(() => setPetState('idle'), 3000);
                } else {
                    appendMessageUI('ai', 'Ошибка: ' + (data.error || 'Неизвестно'));
                    setPetState('idle');
                }
            } catch (err) {
                loadingDiv.remove();
                appendMessageUI('ai', 'Ошибка соединения с сервером.');
                setPetState('idle');
            } finally {
                userInput.disabled = false;
                sendBtn.disabled = false;
                userInput.focus();
            }
        }

        sendBtn.onclick = () => sendMessage();
        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });

        // --- РИСОВАНИЕ (CANVAS) ---
        const drawBtn = document.getElementById('draw-btn');
        const canvasContainer = document.getElementById('canvas-container');
        const canvas = document.getElementById('drawing-canvas');
        const ctx = canvas.getContext('2d');
        let isDrawing = false;

        drawBtn.onclick = () => {
            canvasContainer.classList.add('active');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
        };

        document.getElementById('close-canvas').onclick = () => canvasContainer.classList.remove('active');
        document.getElementById('clear-canvas').onclick = () => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        };

        canvas.addEventListener('mousedown', (e) => { isDrawing = true; ctx.beginPath(); ctx.moveTo(e.offsetX, e.offsetY); });
        canvas.addEventListener('mousemove', (e) => { if(isDrawing) { ctx.lineTo(e.offsetX, e.offsetY); ctx.stroke(); } });
        canvas.addEventListener('mouseup', () => isDrawing = false);
        canvas.addEventListener('mouseout', () => isDrawing = false);

        document.getElementById('ask-canvas').onclick = async () => {
            const askBtn = document.getElementById('ask-canvas');
            askBtn.textContent = '...';
            askBtn.disabled = true;

            try {
                const { data: { text } } = await Tesseract.recognize(canvas, 'eng');
                const cleanText = text.trim();
                canvasContainer.classList.remove('active');
                
                if (cleanText) {
                    sendMessage(cleanText);
                } else {
                    alert('Не удалось распознать текст. Попробуй писать понятнее.');
                }
            } catch (error) {
                console.error(error);
                alert('Ошибка при распознавании.');
            } finally {
                askBtn.textContent = 'Спросить ИИ';
                askBtn.disabled = false;
            }
        };

        // --- НАСТРОЙКИ ---
        const settingsBtn = document.getElementById('settings-btn');
        const settingsModal = document.getElementById('settings-modal');
        const closeSettings = document.getElementById('close-settings');

        // Аккордеон
        const accordions = document.getElementsByClassName("accordion");
        for (let i = 0; i < accordions.length; i++) {
            accordions[i].addEventListener("click", function() {
                this.classList.toggle("active");
                const panel = this.nextElementSibling;
                panel.classList.toggle("show");
            });
        }

        settingsBtn.onclick = () => settingsModal.style.display = 'flex';
        closeSettings.onclick = () => settingsModal.style.display = 'none';

        // Обновление подписи длины
        const lengthSlider = document.getElementById('set-ai-length');
        const lengthVal = document.getElementById('length-val');
        lengthSlider.addEventListener('input', (e) => {
            const v = e.target.value;
            let text = "Средний";
            if(v == 1) text = "Очень мелкий";
            if(v == 2) text = "Мелкий";
            if(v == 4) text = "Большой";
            if(v == 5) text = "Очень большой";
            lengthVal.textContent = `${v} - ${text}`;
        });

        function bindSetting(inputId, cssVar, suffix = '') {
            const input = document.getElementById(inputId);
            if (!input) return;

            input.addEventListener('input', (e) => {
                let val = e.target.value;
                
                if (inputId === 'set-ai-length') {
                    localStorage.setItem('exi_ai_length', val);
                } else if (inputId === 'set-ai-lang') {
                    localStorage.setItem('exi_ai_lang', val);
                } else if (inputId === 'set-anim') {
                    currentAnim = val;
                    localStorage.setItem('my_ai_anim', val);
                } else {
                    if (suffix === 'px') val += 'px';
                    document.documentElement.style.setProperty(cssVar, val);
                    let current = JSON.parse(localStorage.getItem('my_ai_settings')) || {};
                    current[cssVar] = val;
                    localStorage.setItem('my_ai_settings', JSON.stringify(current));
                }
            });
        }

        bindSetting('set-font', '--font-family');
        bindSetting('set-font-size', '--font-size', 'px');
        bindSetting('set-anim', '');
        bindSetting('set-bg', '--bg-color');
        bindSetting('set-sidebar', '--sidebar-bg');
        bindSetting('set-text', '--text-color');
        bindSetting('set-btn', '--btn-bg');
        bindSetting('set-gear', '--gear-color');
        bindSetting('set-pet-color', '--pet-color');
        bindSetting('set-pet-size', '--pet-size', 'px');
        bindSetting('set-ai-length', '');
        bindSetting('set-ai-lang', '');

        // Инициализация
        const savedSettings = JSON.parse(localStorage.getItem('my_ai_settings')) || {};
        for (const [key, value] of Object.entries(savedSettings)) {
            document.documentElement.style.setProperty(key, value);
        }
        
        const animSelect = document.getElementById('set-anim');
        if(animSelect) animSelect.value = currentAnim;

        // Восстанавливаем настройки ИИ
        const savedLength = localStorage.getItem('exi_ai_length') || '3';
        document.getElementById('set-ai-length').value = savedLength;
        lengthSlider.dispatchEvent(new Event('input')); // Обновляем текст

        const savedLang = localStorage.getItem('exi_ai_lang') || 'ru';
        document.getElementById('set-ai-lang').value = savedLang;

        renderChatList();
        if (Object.keys(chats).length === 0) {
            newChatBtn.click();
        } else {
            loadChat(Object.keys(chats).pop());
        }
    </script>
</body>
</html>
