@echo off
chcp 65001 >nul
title Exi Agent Builder
echo ==========================================
echo   Сборка agent.exe
echo ==========================================

python -m pip install pyinstaller
python -m PyInstaller --onefile --noconsole --name agent --icon="%~dp0pet.ico" "%~dp0agent.py"

if errorlevel 1 (
    echo Ошибка сборки!
    pause
    exit /b 1
)

echo.
echo Готово! Файл: dist\agent.exe
pause
