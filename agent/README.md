# Exi Agent

1. Установи Python 3.10+.
2. В папке `agent/` выполни:
   pip install -r requirements.txt
3. Скачай модель Vosk: https://alphacephei.com/vosk/models
   Возьми `vosk-model-small-ru-0.22`, распакуй в `agent/vosk-model-small-ru-0.22`.
4. Запусти сайт локально: в корне проекта `node server.js` (http://localhost:3000).
5. Запусти агента: `python agent.py`.
6. Кликни по Барсику на рабочем столе — он станет синим и начнёт слушать голос.

Ограничения: агент работает только в папке `~/ExiWorkspace`.
