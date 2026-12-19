@echo off
chcp 65001 >nul
title Exi Agent Uninstaller
echo Удаление Exi Agent...
del "%USERPROFILE%\Desktop\Exi Agent.lnk" >nul 2>nul
echo Ярлык удалён. Зависимости Python можно удалить вручную (pip uninstall flask flask-cors PyQt5 vosk sounddevice edge-tts pyautogui Pillow requests).
pause
