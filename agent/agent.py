import os
import sys
import json
import time
import threading
import subprocess
import glob
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS

from PyQt5.QtWidgets import QApplication, QWidget, QMenu
from PyQt5.QtCore import Qt, QTimer, QPoint, pyqtSignal
from PyQt5.QtGui import QPainter, QColor, QBrush, QPen

try:
    import vosk
    import sounddevice as sd
    import queue
    VOSK_AVAILABLE = True
except ImportError:
    VOSK_AVAILABLE = False

try:
    import edge_tts
    import asyncio
    EDGE_TTS_AVAILABLE = True
except ImportError:
    EDGE_TTS_AVAILABLE = False

try:
    import pyautogui
    PYAUTOGUI_AVAILABLE = True
except ImportError:
    PYAUTOGUI_AVAILABLE = False

try:
    from PIL import ImageGrab
    PIL_AVAILABLE = True
except ImportError:
    PIL_AVAILABLE = False

PORT = 5001
WORKSPACE = os.path.join(os.path.expanduser("~"), "ExiWorkspace")
os.makedirs(WORKSPACE, exist_ok=True)

AGENT_COLOR = QColor("#ffaa00")
AGENT_ACTIVE_COLOR = QColor("#0055ff")
AGENT_SIZE = 64

app = Flask(__name__)
CORS(app)

def safe_path(path):
    if not path:
        return None
    full = os.path.abspath(path)
    if not full.startswith(os.path.abspath(WORKSPACE)):
        return None
    return full

@app.route('/ping', methods=['GET'])
def ping():
    return jsonify({"status": "ok", "workspace": WORKSPACE})

@app.route('/execute', methods=['POST'])
def execute():
    data = request.json or {}
    actions = data.get('actions', [])
    results = []
    for action in actions:
        t = action.get('type')
        if t == 'write_file':
            path = safe_path(action.get('path'))
            if not path:
                results.append({"ok": False, "msg": "Путь вне рабочей папки"})
                continue
            try:
                os.makedirs(os.path.dirname(path), exist_ok=True)
                with open(path, 'w', encoding='utf-8') as f:
                    f.write(action.get('content', ''))
                results.append({"ok": True, "msg": f"Файл создан: {path}"})
            except Exception as e:
                results.append({"ok": False, "msg": str(e)})
        elif t == 'read_file':
            path = safe_path(action.get('path'))
            if not path:
                results.append({"ok": False, "msg": "Путь вне рабочей папки"})
                continue
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    results.append({"ok": True, "content": f.read()})
            except Exception as e:
                results.append({"ok": False, "msg": str(e)})
        elif t == 'delete_files':
            pattern = action.get('pattern', '')
            if not pattern:
                results.append({"ok": False, "msg": "Нет шаблона"})
                continue
            full_pattern = os.path.join(WORKSPACE, pattern)
            files = glob.glob(full_pattern)
            deleted = []
            for f in files:
                try:
                    os.remove(f)
                    deleted.append(f)
                except Exception:
                    pass
            results.append({"ok": True, "msg": f"Удалено: {len(deleted)} файлов", "deleted": deleted})
        elif t == 'run':
            cmd = action.get('command', '')
            if not cmd:
                results.append({"ok": False, "msg": "Нет команды"})
                continue
            try:
                subprocess.Popen(cmd, shell=True)
                results.append({"ok": True, "msg": f"Запущено: {cmd}"})
            except Exception as e:
                results.append({"ok": False, "msg": str(e)})
        elif t == 'screenshot':
            if not PIL_AVAILABLE:
                results.append({"ok": False, "msg": "PIL не установлен"})
                continue
            try:
                img = ImageGrab.grab()
                path = os.path.join(WORKSPACE, f"screenshot_{datetime.now().strftime('%Y%m%d_%H%M%S')}.png")
                img.save(path)
                results.append({"ok": True, "msg": f"Скриншот сохранён: {path}"})
            except Exception as e:
                results.append({"ok": False, "msg": str(e)})
        elif t == 'open_folder':
            path = safe_path(action.get('path')) or WORKSPACE
            try:
                os.startfile(path)
                results.append({"ok": True, "msg": f"Открыта папка: {path}"})
            except Exception as e:
                results.append({"ok": False, "msg": str(e)})
        elif t == 'type_text':
            if not PYAUTOGUI_AVAILABLE:
                results.append({"ok": False, "msg": "pyautogui не установлен"})
                continue
            try:
                pyautogui.typewrite(action.get('text', ''), interval=0.05)
                results.append({"ok": True, "msg": "Текст напечатан"})
            except Exception as e:
                results.append({"ok": False, "msg": str(e)})
        else:
            results.append({"ok": False, "msg": f"Неизвестное действие: {t}"})
    return jsonify(results)

def run_flask():
    app.run(host='0.0.0.0', port=PORT, debug=False, use_reloader=False)

class PetOverlay(QWidget):
    voice_result = pyqtSignal(str)

    def __init__(self):
        super().__init__()
        self.setWindowFlags(Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint | Qt.Tool)
        self.setAttribute(Qt.WA_TranslucentBackground)
        self.setFixedSize(AGENT_SIZE, AGENT_SIZE)
        self.setGeometry(100, 100, AGENT_SIZE, AGENT_SIZE)
        self.active = False
        self.dragging = False
        self.drag_pos = QPoint()
        self.voice_result.connect(self.on_voice_result)
        self.bubble_text = ""
        self.bubble_timer = QTimer(self)
        self.bubble_timer.timeout.connect(self.clear_bubble)
        self.voice_queue = queue.Queue() if VOSK_AVAILABLE else None
        self.listening = False

    def paintEvent(self, event):
        painter = QPainter(self)
        painter.setRenderHint(QPainter.Antialiasing)
        color = AGENT_ACTIVE_COLOR if self.active else AGENT_COLOR
        painter.setBrush(QBrush(color))
        painter.setPen(Qt.NoPen)
        painter.drawEllipse(4, 4, AGENT_SIZE - 8, AGENT_SIZE - 8)
        painter.setBrush(QBrush(QColor("#000000")))
        eye = int(AGENT_SIZE * 0.18)
        painter.drawEllipse(int(AGENT_SIZE * 0.28), int(AGENT_SIZE * 0.35), eye, eye)
        painter.drawEllipse(int(AGENT_SIZE * 0.54), int(AGENT_SIZE * 0.35), eye, eye)
        if self.bubble_text:
            painter.setPen(QPen(QColor("#ffffff")))
            painter.drawText(0, -5, AGENT_SIZE, 20, Qt.AlignCenter, self.bubble_text)

    def mousePressEvent(self, event):
        if event.button() == Qt.LeftButton:
            self.dragging = True
            self.drag_pos = event.globalPos() - self.frameGeometry().topLeft()
            self.active = not self.active
            self.update()
            if self.active:
                self.start_listening()
            else:
                self.stop_listening()
            event.accept()

    def mouseMoveEvent(self, event):
        if self.dragging and event.buttons() == Qt.LeftButton:
            self.move(event.globalPos() - self.drag_pos)
            event.accept()

    def mouseReleaseEvent(self, event):
        self.dragging = False
        event.accept()

    def contextMenuEvent(self, event):
        menu = QMenu(self)
        toggle_act = menu.addAction("Активировать/Деактивировать")
        hide_act = menu.addAction("Скрыть")
        quit_act = menu.addAction("Выход")
        action = menu.exec_(self.mapToGlobal(event.pos()))
        if action == toggle_act:
            self.active = not self.active
            self.update()
            if self.active:
                self.start_listening()
            else:
                self.stop_listening()
        elif action == hide_act:
            self.hide()
        elif action == quit_act:
            QApplication.quit()

    def start_listening(self):
        if not VOSK_AVAILABLE or self.listening:
            return
        self.listening = True
        threading.Thread(target=self.listen_loop, daemon=True).start()

    def stop_listening(self):
        self.listening = False

    def listen_loop(self):
        model_path = os.path.join(os.path.dirname(__file__), "vosk-model-small-ru-0.22")
        if not os.path.exists(model_path):
            print("Модель Vosk не найдена")
            return
        model = vosk.Model(model_path)
        samplerate = 16000
        try:
            with sd.RawInputStream(samplerate=samplerate, blocksize=8000, dtype='int16',
                                   channels=1, callback=self.audio_callback):
                rec = vosk.KaldiRecognizer(model, samplerate)
                while self.listening:
                    data = self.voice_queue.get()
                    if rec.AcceptWaveform(data):
                        result = json.loads(rec.Result())
                        text = result.get('text', '')
                        if text:
                            self.voice_result.emit(text)
        except Exception as e:
            print("Ошибка микрофона:", e)

    def audio_callback(self, indata, frames, time, status):
        if self.listening:
            self.voice_queue.put(bytes(indata))

    def on_voice_result(self, text):
        print("Распознано:", text)
        try:
            import requests
            r = requests.post('http://localhost:3000/api/chat', json={
                'message': text, 'length': 3, 'language': 'ru'
            }, timeout=15)
            if r.ok:
                data = r.json()
                reply = data.get('reply', '')
                self.bubble_text = reply[:30] if reply else "..."
                self.bubble_timer.start(4000)
                self.update()
                if EDGE_TTS_AVAILABLE and reply:
                    self.speak(reply)
        except Exception as e:
            print("Ошибка отправки на сайт:", e)

    def clear_bubble(self):
        self.bubble_text = ""
        self.update()

    def speak(self, text):
        if not EDGE_TTS_AVAILABLE:
            return
        try:
            asyncio.run(edge_tts.Communicate(text, "ru-RU-SvetlanaNeural").save("reply.mp3"))
            os.startfile("reply.mp3")
        except Exception as e:
            print("Ошибка TTS:", e)

def main():
    threading.Thread(target=run_flask, daemon=True).start()
    app_qt = QApplication(sys.argv)
    pet = PetOverlay()
    pet.show()
    sys.exit(app_qt.exec_())

if __name__ == '__main__':
    main()
