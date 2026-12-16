@echo off
title Pikatom - Registro automatico
cd /d "%~dp0"
set PORT=8798
where py >nul 2>nul
if %errorlevel%==0 goto runpy
where python >nul 2>nul
if %errorlevel%==0 goto runpython
echo No se encontro Python. Instala Python desde https://www.python.org/downloads/ y marca Add Python to PATH.
pause
exit /b 1
:runpy
start "Pikatom Server" /min cmd /k "cd /d ""%~dp0"" && py server.py"
goto openbrowser
:runpython
start "Pikatom Server" /min cmd /k "cd /d ""%~dp0"" && python server.py"
:openbrowser
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8798/inicio.html"
echo.
echo Para el guardado automatico, instala la extension incluida en la carpeta extension-showdown.
pause
