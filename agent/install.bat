@echo off
chcp 65001 >nul
title Exi Agent Installer
echo ==========================================
echo   Установка Exi Agent
echo ==========================================

where python >nul 2>nul
if errorlevel 1 (
    echo Python не найден! Установи Python 3.10+ с python.org и добавь в PATH.
    pause
    exit /b 1
)

echo [1/4] Установка зависимостей...
python -m pip install --upgrade pip
python -m pip install -r "%~dp0requirements.txt"
if errorlevel 1 (
    echo Ошибка установки зависимостей.
    pause
    exit /b 1
)

echo [2/4] Скачивание модели Vosk (русский, ~50 МБ)...
if not exist "%~dp0vosk-model-small-ru-0.22" (
    powershell -Command "Invoke-WebRequest -Uri 'https://alphacephei.com/vosk/models/vosk-model-small-ru-0.22.zip' -OutFile '%~dp0vosk.zip'"
    powershell -Command "Expand-Archive -Path '%~dp0vosk.zip' -DestinationPath '%~dp0' -Force"
    del "%~dp0vosk.zip"
)

echo [3/4] Создание ярлыка на рабочем столе...
set SCRIPT_DIR=%~dp0
powershell -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut([Environment]::GetFolderPath('Desktop') + '\Exi Agent.lnk'); $s.TargetPath = 'pythonw.exe'; $s.Arguments = '\"%SCRIPT_DIR%agent.py\"'; $s.IconLocation = '%SCRIPT_DIR%pet.ico'; $s.WorkingDirectory = '%SCRIPT_DIR%'; $s.Save()"

echo [4/4] Создание деинсталлятора...
copy "%~dp0uninstall.bat" "%APPDATA%\ExiAgent_uninstall.bat" >nul

echo.
echo Готово! Ярлык "Exi Agent" создан на рабочем столе.
echo Для удаления запусти: %APPDATA%\ExiAgent_uninstall.bat
pause
