const chatContainer = document.getElementById('chat-container');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const chatList = document.getElementById('chat-list');
const newChatBtn = document.getElementById('new-chat-btn');
const aiCanvas = document.getElementById('ai-draw-canvas');
const ctx = aiCanvas.getContext('2d');
const sidebar = document.getElementById('sidebar');
const collapseBtn = document.getElementById('collapse-btn');
const chatTitle = document.getElementById('chat-title');
const bgFx = document.getElementById('bg-fx');

function resizeCanvas() {
    aiCanvas.width = window.innerWidth;
    aiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', () => { resizeCanvas(); redrawLast(); });
resizeCanvas();

let lastDrawCommands = [];
let animTimer = null;
function stopAnimation() {
    if (animTimer) clearTimeout(animTimer);
    animTimer = null;
}

let currentChatId = Date.now().toString();
let chats = JSON.parse(localStorage.getItem('my_ai_chats')) || {};

// Для каждого чата помним, идёт ли в нём генерация
const generating = {};

function getChatIconSvg() {
    return `<svg viewBox="0 0 24 24" class="duotone-icon">
        <path class="icon-primary" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        <path class="icon-secondary" d="M8 9h8M8 13h5"/>
    </svg>`;
}

function saveChats() {
    const chatsToSave = {};
    for (const id in chats) {
        chatsToSave[id] = {
            messages: chats[id].messages.map(m => ({
                role: m.role,
                content: m.content
            })),
            title: chats[id].title || null
        };
    }
    try {
        localStorage.setItem('my_ai_chats', JSON.stringify(chatsToSave));
    } catch (e) {
        console.warn('Не удалось сохранить историю (переполнение):', e);
    }
    renderChatList();
}

function renderChatList() {
    chatList.innerHTML = '';
    Object.keys(chats).reverse().forEach(id => {
        const chat = chats[id];
        if (chat.messages.length === 0 && !generating[id]) return;
        const container = document.createElement('div');
        container.className = 'chat-item-container' + (id === currentChatId ? ' active' : '');
        const iconSpan = document.createElement('span');
        iconSpan.className = 'chat-item-icon';
        iconSpan.innerHTML = getChatIconSvg();
        const textSpan = document.createElement('span');
        textSpan.className = 'chat-item-text';
        const firstUserMsg = chat.messages.find(m => m.role === 'user');
        let label = chat.title || (firstUserMsg ? firstUserMsg.content.substring(0, 25) : 'Новый чат');
        if (generating[id]) label = '⏳ ' + label;
        textSpan.textContent = label;
        const delBtn = document.createElement('button');
        delBtn.className = 'delete-chat-btn';
        delBtn.innerHTML = '✕';
        delBtn.onclick = (e) => {
            e.stopPropagation();
            if(confirm('Удалить этот чат?')) {
                delete chats[id];
                if(currentChatId === id) {
                    if(Object.keys(chats).length > 0) loadChat(Object.keys(chats).pop());
                    else newChatBtn.click();
                }
                saveChats();
            }
        };
        container.onclick = () => loadChat(id);
        container.appendChild(iconSpan);
        container.appendChild(textSpan);
        container.appendChild(delBtn);
        chatList.appendChild(container);
    });
}

function updateChatTitle() {
    if (!chatTitle) return;
    const chat = chats[currentChatId];
    chatTitle.textContent = (chat && chat.title) ? chat.title : '';
}

function resetPetToDefault() {
    applyPetStyle({ color: null, shape: 'circle', size: null, eyes: 'dots', extra: [] });
    setPetEmotion('neutral');
}

function loadChat(id) {
    currentChatId = id;
    chatContainer.innerHTML = '';
    stopAnimation();
    lastDrawCommands = [];
    clearDraw();
    renderChatList();
    if (chats[id]) {
        chats[id].messages.forEach(msg => appendMessageUI(msg.role, msg.content, msg.attachments || null));
    }
    updateChatTitle();
    resetPetToDefault();
    if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise();
    if (sidebar.classList.contains('expanded')) {
        sidebar.classList.remove('expanded');
        sidebar.classList.add('collapsed');
    }
}

newChatBtn.onclick = () => {
    currentChatId = Date.now().toString();
    chats[currentChatId] = { messages: [] };
    saveChats();
    chatContainer.innerHTML = '';
    stopAnimation();
    clearDraw();
    resetPetToDefault();
    updateChatTitle();
    userInput.focus();
    if (sidebar.classList.contains('expanded')) {
        sidebar.classList.remove('expanded');
        sidebar.classList.add('collapsed');
    }
};

collapseBtn.onclick = () => {
    if (sidebar.classList.contains('expanded')) {
        sidebar.classList.remove('expanded');
        sidebar.classList.add('collapsed');
    } else if (sidebar.classList.contains('collapsed')) {
        sidebar.classList.remove('collapsed');
        sidebar.classList.add('expanded');
    } else {
        sidebar.classList.add('expanded');
    }
};

// --- ШАР ---
const petContainer = document.getElementById('pet-container');
const petBody = document.getElementById('pet-body');
const eyes = document.querySelectorAll('.pet-eye');
const emotionMap = { 'happy':'happy','sad':'sad','surprised':'surprised','thinking':'thinking','neutral':'neutral','angry':'angry','cool':'cool' };

function setPetEmotion(emotion) {
    const cls = emotionMap[emotion] || 'neutral';
    eyes.forEach(eye => {
        eye.classList.remove('happy','sad','surprised','thinking','neutral','angry','cool');
        eye.classList.add(cls);
    });
}

function applyPetStyle(style) {
    if (!style) style = {};
    if (style.color) document.documentElement.style.setProperty('--pet-color', style.color);
    if (style.size) document.documentElement.style.setProperty('--pet-size', style.size + 'px');
    if (style.shape) {
        petBody.classList.remove('shape-square', 'shape-blob');
        if (style.shape === 'square') petBody.classList.add('shape-square');
        if (style.shape === 'blob') petBody.classList.add('shape-blob');
    }
    if (style.eyes) {
        eyes.forEach(eye => {
            eye.classList.remove('hearts','stars','cat','big','small','closed');
            if (style.eyes !== 'dots') eye.classList.add(style.eyes);
        });
    }
    document.querySelectorAll('.pet-ear, .pet-arm, .pet-leg, .pet-tail, .pet-crown, .pet-glasses').forEach(el => el.remove());
    if (Array.isArray(style.extra)) {
        style.extra.forEach(part => {
            if (part === 'ears') {
                const l = document.createElement('div'); l.className = 'pet-ear left'; petBody.appendChild(l);
                const r = document.createElement('div'); r.className = 'pet-ear right'; petBody.appendChild(r);
            } else if (part === 'arms') {
                const l = document.createElement('div'); l.className = 'pet-arm left'; petBody.appendChild(l);
                const r = document.createElement('div'); r.className = 'pet-arm right'; petBody.appendChild(r);
            } else if (part === 'legs') {
                const l = document.createElement('div'); l.className = 'pet-leg left'; petBody.appendChild(l);
                const r = document.createElement('div'); r.className = 'pet-leg right'; petBody.appendChild(r);
            } else if (part === 'tail') {
                const t = document.createElement('div'); t.className = 'pet-tail'; petBody.appendChild(t);
            } else if (part === 'crown') {
                const c = document.createElement('div'); c.className = 'pet-crown'; petBody.appendChild(c);
            } else if (part === 'glasses') {
                const g = document.createElement('div'); g.className = 'pet-glasses'; petBody.appendChild(g);
            }
        });
    }
}

document.addEventListener('mousemove', (e) => {
    const rect = petContainer.getBoundingClientRect();
    const cx = rect.left + rect.width/2;
    const cy = rect.top + rect.height/2;
    const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
    const dist = Math.min(12, Math.hypot(e.clientX - cx, e.clientY - cy) / 15);
    eyes.forEach(eye => {
        eye.style.transform = `translate(${Math.cos(angle)*dist}px, ${Math.sin(angle)*dist}px)`;
    });
});

function doPetAction(action) {
    if (!action || action === 'none') return;
    const style = getComputedStyle(document.documentElement);
    let x = parseFloat(style.getPropertyValue('--pet-x')) || 88;
    let y = parseFloat(style.getPropertyValue('--pet-y')) || 15;
    const step = 15;
    if (action === 'move_left') x = Math.max(0, x - step);
    if (action === 'move_right') x = Math.min(100, x + step);
    if (action === 'move_up') y = Math.max(0, y - step);
    if (action === 'move_down') y = Math.min(100, y + step);
    if (action === 'hide') petContainer.style.opacity = '0';
    if (action === 'show') petContainer.style.opacity = '1';
    if (action === 'jump') {
        petContainer.style.transform = 'translate(-50%, -50%) translateY(-20px)';
        setTimeout(() => petContainer.style.transform = 'translate(-50%, -50%)', 250);
    }
    if (action === 'spin') {
        petContainer.style.transform = 'translate(-50%, -50%) rotate(360deg)';
        setTimeout(() => petContainer.style.transform = 'translate(-50%, -50%) rotate(0deg)', 300);
    }
    document.documentElement.style.setProperty('--pet-x', x + '%');
    document.documentElement.style.setProperty('--pet-y', y + '%');
}

// --- РИСОВАНИЕ ---
function clearDraw() {
    ctx.clearRect(0, 0, aiCanvas.width, aiCanvas.height);
    lastDrawCommands = [];
}
function redrawLast() {
    if (lastDrawCommands.length) drawAIBackground(lastDrawCommands);
}
function drawAIBackground(commands) {
    lastDrawCommands = commands;
    ctx.clearRect(0, 0, aiCanvas.width, aiCanvas.height);
    const w = aiCanvas.width, h = aiCanvas.height;
    const mapX = v => (v / 100) * w;
    const mapY = v => (v / 100) * h;
    commands.forEach(cmd => {
        if (!cmd || !cmd.type) return;
        ctx.save();
        ctx.lineWidth = cmd.width || 3;
        ctx.strokeStyle = cmd.color || '#ffffff';
        ctx.fillStyle = cmd.fillColor || cmd.color || '#ffffff';
        ctx.globalAlpha = cmd.opacity != null ? cmd.opacity : 1;
        if (cmd.type === 'rect') {
            ctx.beginPath();
            ctx.rect(mapX(cmd.x), mapY(cmd.y), (cmd.w / 100) * w, (cmd.h / 100) * h);
            if (cmd.fill) ctx.fill();
            ctx.stroke();
        } else if (cmd.type === 'circle') {
            ctx.beginPath();
            ctx.arc(mapX(cmd.x), mapY(cmd.y), (cmd.r / 100) * Math.min(w, h), 0, Math.PI * 2);
            if (cmd.fill) ctx.fill();
            ctx.stroke();
        } else if (cmd.type === 'line') {
            ctx.beginPath();
            ctx.moveTo(mapX(cmd.x1), mapY(cmd.y1));
            ctx.lineTo(mapX(cmd.x2), mapY(cmd.y2));
            ctx.stroke();
        } else if (cmd.type === 'polygon' && Array.isArray(cmd.points)) {
            ctx.beginPath();
            cmd.points.forEach((p, i) => {
                if (i === 0) ctx.moveTo(mapX(p[0]), mapY(p[1]));
                else ctx.lineTo(mapX(p[0]), mapY(p[1]));
            });
            ctx.closePath();
            if (cmd.fill) ctx.fill();
            ctx.stroke();
        } else if (cmd.type === 'path' && cmd.d) {
            const path = new Path2D(cmd.d);
            ctx.save();
            ctx.scale(w / 100, h / 100);
            if (cmd.fill) ctx.fill(path);
            ctx.stroke(path);
            ctx.restore();
        }
        ctx.restore();
    });
}

function playAnimation(frames) {
    stopAnimation();
    if (!frames || !frames.length) return;
    let i = 0;
    function next() {
        if (i >= frames.length) { animTimer = null; return; }
        const frame = frames[i++];
        drawAIBackground(frame.draw || []);
        animTimer = setTimeout(next, frame.duration || 500);
    }
    next();
}

// --- ДЕЙСТВИЯ ---
function doMessageAction(action) {
    if (!action || action === 'none') return;
    const msgs = chatContainer.querySelectorAll('.message');
    if (action === 'shake') {
        msgs.forEach(m => {
            m.style.transform = 'translateX(-6px)';
            setTimeout(() => m.style.transform = 'translateX(6px)', 80);
            setTimeout(() => m.style.transform = 'translateX(0)', 160);
        });
    } else if (action === 'move_up') {
        chatContainer.style.transform = 'translateY(-80px)';
        setTimeout(() => chatContainer.style.transform = 'translateY(0)', 800);
    } else if (action === 'move_down') {
        chatContainer.style.transform = 'translateY(80px)';
        setTimeout(() => chatContainer.style.transform = 'translateY(0)', 800);
    } else if (action === 'move_left') {
        chatContainer.style.transform = 'translateX(-120px)';
        setTimeout(() => chatContainer.style.transform = 'translateX(0)', 800);
    } else if (action === 'move_right') {
        chatContainer.style.transform = 'translateX(120px)';
        setTimeout(() => chatContainer.style.transform = 'translateX(0)', 800);
    } else if (action === 'hide') {
        chatContainer.style.opacity = '0';
    } else if (action === 'show') {
        chatContainer.style.opacity = '1';
    } else if (action === 'clear') {
        chatContainer.innerHTML = '';
    } else if (action === 'scatter') {
        msgs.forEach(m => {
            const dx = (Math.random() - 0.5) * 200;
            const dy = (Math.random() - 0.5) * 200;
            m.style.transform = `translate(${dx}px, ${dy}px)`;
        });
    } else if (action === 'stack_top') {
        msgs.forEach(m => { m.style.transform = 'translateY(-30px)'; });
    }
}
function doUIAction(action) {
    if (!action || action === 'none') return;
    const modal = document.getElementById('settings-modal');
    if (action === 'hide_sidebar') sidebar.classList.add('hidden');
    if (action === 'show_sidebar') sidebar.classList.remove('hidden');
    if (action === 'clear_draw') { stopAnimation(); clearDraw(); }
    if (action === 'clear_chat') chatContainer.innerHTML = '';
    if (action === 'toggle_settings') {
        modal.style.display = (modal.style.display === 'flex') ? 'none' : 'flex';
    }
}

// --- ЧАТ ---
function appendMessageUI(role, text, attachments = null) {
    const div = document.createElement('div');
    div.className = 'message ' + role;

    if (attachments && attachments.length > 0) {
        attachments.forEach(att => {
            if (att.type === 'image') {
                const img = document.createElement('img');
                img.src = att.dataUrl;
                img.className = 'msg-image';
                div.appendChild(img);
            }
        });
    }

    const span = document.createElement('span');
    span.innerHTML = text;
    div.appendChild(span);
    chatContainer.appendChild(div);
    const isFormula = text.includes('$') || text.includes('\\(');
    if (isFormula && window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([div]);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// --- ВЛОЖЕНИЯ ---
let pendingAttachments = [];
let previewWrap = null;

function ensurePreviewWrap() {
    if (!previewWrap) {
        previewWrap = document.createElement('div');
        previewWrap.className = 'attachment-preview';
        document.getElementById('main-content').appendChild(previewWrap);
    }
    return previewWrap;
}

function addPendingAttachment(type, dataUrl) {
    pendingAttachments.push({ type, dataUrl });
    renderAttachmentsPreview();
}

function renderAttachmentsPreview() {
    const wrap = ensurePreviewWrap();
    wrap.innerHTML = '';
    pendingAttachments.forEach((att, idx) => {
        const thumb = document.createElement('div');
        thumb.className = 'thumb';
        const img = document.createElement('img');
        img.src = att.dataUrl;
        thumb.appendChild(img);
        const rm = document.createElement('button');
        rm.className = 'remove';
        rm.textContent = '✕';
        rm.onclick = () => {
            pendingAttachments.splice(idx, 1);
            renderAttachmentsPreview();
        };
        thumb.appendChild(rm);
        wrap.appendChild(thumb);
    });
}

function clearPendingAttachments() {
    pendingAttachments = [];
    if (previewWrap) previewWrap.innerHTML = '';
}

document.addEventListener('paste', (e) => {
    const items = (e.clipboardData || window.clipboardData).items;
    for (const item of items) {
        if (item.type.indexOf('image') !== -1) {
            const file = item.getAsFile();
            const reader = new FileReader();
            reader.onload = () => addPendingAttachment('image', reader.result);
            reader.readAsDataURL(file);
            e.preventDefault();
            break;
        }
    }
});

// --- ПОТОКОВАЯ ОТПРАВКА ---
function applyMeta(meta, targetChatId) {
    if (targetChatId !== currentChatId) return;
    if (meta.title && !chats[targetChatId].title) {
        chats[targetChatId].title = meta.title;
        saveChats();
        updateChatTitle();
    }
    if (meta.emotion_sequence && meta.emotion_sequence.length > 0) {
        let i = 0;
        function playSeq() {
            if (i < meta.emotion_sequence.length) {
                setPetEmotion(meta.emotion_sequence[i]);
                i++;
                setTimeout(playSeq, 500);
            } else {
                setPetEmotion(meta.emotion || 'neutral');
            }
        }
        playSeq();
    } else if (meta.emotion) {
        setPetEmotion(meta.emotion);
    }
    if (meta.pet_action) doPetAction(meta.pet_action);
    if (meta.pet_style) applyPetStyle(meta.pet_style);
    if (meta.message_action) doMessageAction(meta.message_action);
    if (meta.ui_action) doUIAction(meta.ui_action);
    if (meta.animation && meta.animation.length > 0) playAnimation(meta.animation);
    else if (meta.draw && meta.draw.length > 0) drawAIBackground(meta.draw);
}

// Готовим историю (последние N сообщений) для контекста
function buildHistory(chatId) {
    const chat = chats[chatId];
    if (!chat) return { history: [], historyText: '' };
    const msgs = chat.messages.filter(m => m.role === 'user' || m.role === 'ai');
    const last = msgs.slice(-16);
    const history = last.map(m => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.content
    }));
    const historyText = last.map(m => `${m.role === 'ai' ? 'ИИ' : 'Пользователь'}: ${m.content}`).join('\n');
    return { history, historyText };
}

// Добавляет сообщение в конкретный чат, не трогая DOM, если это не активный чат
function pushMessageToChat(chatId, role, content) {
    if (!chats[chatId]) chats[chatId] = { messages: [] };
    chats[chatId].messages.push({ role, content });
    saveChats();
}

async function sendMessage(overrideText = null) {
    const text = overrideText || userInput.value.trim();
    if (!text && pendingAttachments.length === 0) return;

    const chatIdAtSend = currentChatId;
    if (!chats[chatIdAtSend]) chats[chatIdAtSend] = { messages: [] };

    const attachmentsToSend = pendingAttachments.slice();
    const messageForChat = text || (attachmentsToSend.length > 0 ? 'Опиши, что на вложении.' : '');

    chats[chatIdAtSend].messages.push({ role: 'user', content: messageForChat });
    saveChats();
    if (chatIdAtSend === currentChatId) {
        appendMessageUI('user', messageForChat, attachmentsToSend);
    }
    clearPendingAttachments();
    if (!overrideText) userInput.value = '';

    const { history, historyText } = buildHistory(chatIdAtSend);
    // Убираем из истории последнее сообщение пользователя (оно уйдёт отдельно как userMessage)
    if (history.length && history[history.length - 1].role === 'user') {
        history.pop();
    }

    const aiLength = localStorage.getItem('exi_ai_length') || '5';
    const aiLang = localStorage.getItem('exi_ai_lang') || 'ru';

    generating[chatIdAtSend] = true;
    renderChatList();

    let loadingDiv = null;
    if (chatIdAtSend === currentChatId) {
        userInput.disabled = true; sendBtn.disabled = true;
        setPetEmotion('thinking');
        loadingDiv = document.createElement('div');
        loadingDiv.className = 'message ai';
        loadingDiv.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
        chatContainer.appendChild(loadingDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    let streamedText = '';
    let messageSpan = null;
    let aiDiv = null;

    const isActiveChat = () => chatIdAtSend === currentChatId;

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: messageForChat,
                length: aiLength,
                language: aiLang,
                attachments: attachmentsToSend,
                history,
                historyText
            })
        });

        if (!response.body) throw new Error('Нет потока');
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let fallback = false;

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const parts = buffer.split('\n\n');
            buffer = parts.pop();
            for (const part of parts) {
                const lines = part.split('\n');
                for (const line of lines) {
                    if (!line.startsWith('data:')) continue;
                    const dataStr = line.slice(5).trim();
                    if (!dataStr) continue;
                    let obj;
                    try { obj = JSON.parse(dataStr); } catch { continue; }

                    if (obj.fallback) { fallback = true; continue; }

                    if (obj.delta) {
                        streamedText += obj.delta;
                        if (isActiveChat()) {
                            if (!aiDiv) {
                                if (loadingDiv) loadingDiv.remove();
                                aiDiv = document.createElement('div');
                                aiDiv.className = 'message ai';
                                messageSpan = document.createElement('span');
                                aiDiv.appendChild(messageSpan);
                                chatContainer.appendChild(aiDiv);
                            }
                            messageSpan.textContent = streamedText;
                            chatContainer.scrollTop = chatContainer.scrollHeight;
                        }
                    }

                    if (obj.error && isActiveChat()) {
                        if (loadingDiv) loadingDiv.remove();
                        appendMessageUI('ai', 'Ошибка: ' + obj.error);
                        setPetEmotion('sad');
                    }

                    if (obj.done && obj.meta) {
                        const meta = obj.meta;
                        const finalReply = meta.reply || streamedText;
                        // Сохраняем в исходный чат
                        pushMessageToChat(chatIdAtSend, 'ai', finalReply);
                        if (isActiveChat()) {
                            if (loadingDiv) loadingDiv.remove();
                            if (!aiDiv) {
                                aiDiv = document.createElement('div');
                                aiDiv.className = 'message ai';
                                messageSpan = document.createElement('span');
                                aiDiv.appendChild(messageSpan);
                                chatContainer.appendChild(aiDiv);
                            }
                            messageSpan.textContent = finalReply;
                            applyMeta(meta, chatIdAtSend);
                            chatContainer.scrollTop = chatContainer.scrollHeight;
                        } else {
                            // Чат не активен — просто обновляем заголовок/список
                            if (meta.title && !chats[chatIdAtSend].title) {
                                chats[chatIdAtSend].title = meta.title;
                                saveChats();
                            }
                        }
                    }
                }
            }
        }

        if (fallback) {
            const plainRes = await fetch('/api/chat/plain', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: messageForChat,
                    length: aiLength,
                    language: aiLang,
                    attachments: attachmentsToSend,
                    history,
                    historyText
                })
            });
            const data = await plainRes.json();
            if (loadingDiv) loadingDiv.remove();
            if (data.reply) {
                pushMessageToChat(chatIdAtSend, 'ai', data.reply);
                if (isActiveChat()) {
                    appendMessageUI('ai', data.reply);
                    applyMeta(data, chatIdAtSend);
                } else if (data.title && !chats[chatIdAtSend].title) {
                    chats[chatIdAtSend].title = data.title;
                    saveChats();
                }
            } else if (isActiveChat()) {
                appendMessageUI('ai', 'Ошибка: ' + (data.error || 'Неизвестно'));
                setPetEmotion('sad');
            }
        }
    } catch (err) {
        if (loadingDiv) loadingDiv.remove();
        if (isActiveChat()) {
            appendMessageUI('ai', 'Ошибка соединения с сервером.');
            setPetEmotion('sad');
        }
    } finally {
        generating[chatIdAtSend] = false;
        renderChatList();
        if (isActiveChat()) {
            userInput.disabled = false; sendBtn.disabled = false; userInput.focus();
        }
    }
}
sendBtn.onclick = () => sendMessage();
userInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });

// --- ЗАГРУЗКА ФОТО ---
const imageUpload = document.getElementById('image-upload');
if (imageUpload) {
    imageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => addPendingAttachment('image', reader.result);
        reader.readAsDataURL(file);
        e.target.value = '';
    });
}

// --- РИСОВАЛКА ---
const drawBtn = document.getElementById('draw-btn');
const canvasContainer = document.getElementById('canvas-container');
const drawingCanvas = document.getElementById('drawing-canvas');
const drawCtx = drawingCanvas.getContext('2d');
let isDrawingCanvas = false;

if (drawBtn) {
    drawBtn.onclick = () => {
        canvasContainer.classList.add('active');
        drawCtx.fillStyle = '#ffffff';
        drawCtx.fillRect(0, 0, drawingCanvas.width, drawingCanvas.height);
        drawCtx.strokeStyle = '#000000';
        drawCtx.lineWidth = 3;
        drawCtx.lineCap = 'round';
    };
}
document.getElementById('close-canvas').onclick = () => canvasContainer.classList.remove('active');
document.getElementById('clear-canvas').onclick = () => {
    drawCtx.fillStyle = '#ffffff';
    drawCtx.fillRect(0, 0, drawingCanvas.width, drawingCanvas.height);
};
drawingCanvas.addEventListener('mousedown', (e) => { isDrawingCanvas = true; drawCtx.beginPath(); drawCtx.moveTo(e.offsetX, e.offsetY); });
drawingCanvas.addEventListener('mousemove', (e) => { if(isDrawingCanvas) { drawCtx.lineTo(e.offsetX, e.offsetY); drawCtx.stroke(); } });
drawingCanvas.addEventListener('mouseup', () => isDrawingCanvas = false);
drawingCanvas.addEventListener('mouseout', () => isDrawingCanvas = false);

document.getElementById('ask-canvas').onclick = async () => {
    const askBtn = document.getElementById('ask-canvas');
    askBtn.textContent = '...';
    askBtn.disabled = true;
    try {
        const { data: { text } } = await Tesseract.recognize(drawingCanvas, 'eng');
        const cleanText = text.trim();
        canvasContainer.classList.remove('active');
        if (cleanText) sendMessage(cleanText);
        else alert('Не удалось распознать текст. Попробуй писать понятнее.');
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
const accordions = document.getElementsByClassName("accordion");
for (let i = 0; i < accordions.length; i++) {
    accordions[i].addEventListener("click", function() {
        this.classList.toggle("active");
        this.nextElementSibling.classList.toggle("show");
    });
}
settingsBtn.onclick = () => settingsModal.style.display = 'flex';
closeSettings.onclick = () => settingsModal.style.display = 'none';

const lengthSlider = document.getElementById('set-ai-length');
const lengthVal = document.getElementById('length-val');
function updateLengthLabel(v) {
    let text = "Средний";
    if (v == 1) text = "Очень мелкий";
    else if (v == 2) text = "Мелкий";
    else if (v == 3) text = "Меньше среднего";
    else if (v == 5) text = "Средний";
    else if (v == 6) text = "Больше среднего";
    else if (v == 7) text = "Большой";
    else if (v == 8) text = "Очень большой";
    else if (v == 9) text = "Огромный";
    else if (v == 10) text = "Максимальный";
    lengthVal.textContent = `${v} - ${text}`;
}
lengthSlider.addEventListener('input', (e) => updateLengthLabel(e.target.value));

function petSizeFromSlider(v) { return 30 + v * 10; }
function petPosFromSlider(v) { return v * 10; }
function fontFromSlider(v) { return 10 + v * 2; }
function bgfxSizeFromSlider(v) { return 20 + v * 20; }
function bgfxSpeedFromSlider(v) { return 3000 - v * 250; }
function bgfxBlurFromSize(v) { return 10 + v * 5; }

function bindSetting(inputId, cssVar, suffix = '') {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.addEventListener('input', (e) => {
        let val = e.target.value;
        if (inputId === 'set-ai-length') {
            localStorage.setItem('exi_ai_length', val);
            return;
        }
        if (inputId === 'set-ai-lang') {
            localStorage.setItem('exi_ai_lang', val);
            return;
        }
        if (inputId === 'set-pet-x') val = petPosFromSlider(val) + '%';
        else if (inputId === 'set-pet-y') val = petPosFromSlider(val) + '%';
        else if (inputId === 'set-pet-size') val = petSizeFromSlider(val) + 'px';
        else if (inputId === 'set-font-size') val = fontFromSlider(val) + 'px';
        else if (inputId === 'set-bgfx-count') val = val;
        else if (inputId === 'set-bgfx-size') {
            const n = parseInt(val);
            document.documentElement.style.setProperty('--bgfx-size', bgfxSizeFromSlider(n) + 'px');
            document.documentElement.style.setProperty('--bgfx-blur', bgfxBlurFromSize(n) + 'px');
            let current = JSON.parse(localStorage.getItem('my_ai_settings')) || {};
            current['--bgfx-size'] = bgfxSizeFromSlider(n) + 'px';
            current['--bgfx-blur'] = bgfxBlurFromSize(n) + 'px';
            localStorage.setItem('my_ai_settings', JSON.stringify(current));
            applyBgFx();
            return;
        }
        else if (inputId === 'set-bgfx-speed') val = bgfxSpeedFromSlider(val) + 'ms';
        else if (suffix) val += suffix;

        document.documentElement.style.setProperty(cssVar, val);
        let current = JSON.parse(localStorage.getItem('my_ai_settings')) || {};
        current[cssVar] = val;
        localStorage.setItem('my_ai_settings', JSON.stringify(current));

        if (inputId.startsWith('set-bgfx')) applyBgFx();
    });
}

bindSetting('set-font', '--font-family');
bindSetting('set-font-size', '--font-size');
bindSetting('set-bg', '--bg-color');
bindSetting('set-sidebar', '--sidebar-bg');
bindSetting('set-text', '--text-color');
bindSetting('set-btn', '--btn-bg');
bindSetting('set-user-msg', '--user-msg-bg');
bindSetting('set-ai-msg', '--ai-msg-bg');
bindSetting('set-gear', '--icon-color');
bindSetting('set-pet-color', '--pet-color');
bindSetting('set-pet-size', '--pet-size');
bindSetting('set-pet-x', '--pet-x');
bindSetting('set-pet-y', '--pet-y');
bindSetting('set-ai-length', '');
bindSetting('set-ai-lang', '');
bindSetting('set-bgfx-color1', '--bgfx-color1');
bindSetting('set-bgfx-count', '--bgfx-count');
bindSetting('set-bgfx-size', '--bgfx-size');
bindSetting('set-bgfx-speed', '--bgfx-speed');

// --- ФОН НА ВЕСЬ ЧАТ (круги) ---
const bgfxType = document.getElementById('set-bgfx-type');

function getCssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

let circleInterval = null;

function applyBgFx() {
    if (circleInterval) { clearInterval(circleInterval); circleInterval = null; }
    if (!bgFx) return;
    bgFx.className = '';
    bgFx.innerHTML = '';

    const type = bgfxType ? bgfxType.value : 'none';
    if (type === 'none') return;
    bgFx.classList.add(type);

    if (type === 'circles') {
        const count = parseInt(getCssVar('--bgfx-count')) || 5;
        const speed = parseFloat(getCssVar('--bgfx-speed')) || 1000;
        let active = 0;

        function spawn() {
            if (active >= count) return;
            const c = document.createElement('div');
            c.className = 'bg-circle';
            const rect = bgFx.getBoundingClientRect();
            c.style.left = Math.random() * Math.max(0, rect.width - 140) + 'px';
            c.style.top = Math.random() * Math.max(0, rect.height - 140) + 'px';
            bgFx.appendChild(c);
            active++;
            setTimeout(() => { c.remove(); active--; }, speed + 900);
        }

        for (let i = 0; i < count; i++) setTimeout(spawn, i * 250);
        circleInterval = setInterval(spawn, Math.max(300, speed / 2));
    }
}

if (bgfxType) {
    bgfxType.addEventListener('change', () => {
        localStorage.setItem('exi_bgfx_type', bgfxType.value);
        applyBgFx();
    });
}

// Инициализация
const savedSettings = JSON.parse(localStorage.getItem('my_ai_settings')) || {};
for (const [key, value] of Object.entries(savedSettings)) {
    document.documentElement.style.setProperty(key, value);
}
(function syncSliders() {
    const petX = document.getElementById('set-pet-x');
    const petY = document.getElementById('set-pet-y');
    const petSize = document.getElementById('set-pet-size');
    const fontSize = document.getElementById('set-font-size');
    const bgCount = document.getElementById('set-bgfx-count');
    const bgSize = document.getElementById('set-bgfx-size');
    const bgSpeed = document.getElementById('set-bgfx-speed');

    if (petX) petX.value = Math.round((parseFloat(getCssVar('--pet-x')) || 88) / 10) || 9;
    if (petY) petY.value = Math.round((parseFloat(getCssVar('--pet-y')) || 15) / 10) || 2;
    if (petSize) petSize.value = Math.round(((parseFloat(getCssVar('--pet-size')) || 60) - 30) / 10) || 6;
    if (fontSize) fontSize.value = Math.round(((parseFloat(getCssVar('--font-size')) || 16) - 10) / 2) || 3;
    if (bgCount) bgCount.value = parseInt(getCssVar('--bgfx-count')) || 5;
    if (bgSize) bgSize.value = Math.round(((parseFloat(getCssVar('--bgfx-size')) || 80) - 20) / 20) || 3;
    if (bgSpeed) bgSpeed.value = Math.round((3000 - (parseFloat(getCssVar('--bgfx-speed')) || 1000)) / 250) || 8;
})();

const savedLength = localStorage.getItem('exi_ai_length') || '5';
document.getElementById('set-ai-length').value = savedLength;
updateLengthLabel(savedLength);
const savedLang = localStorage.getItem('exi_ai_lang') || 'ru';
document.getElementById('set-ai-lang').value = savedLang;
if (bgfxType) {
    bgfxType.value = localStorage.getItem('exi_bgfx_type') || 'none';
    applyBgFx();
}

renderChatList();
if (Object.keys(chats).length === 0) newChatBtn.click();
else loadChat(Object.keys(chats).pop());
