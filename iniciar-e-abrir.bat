@echo off
cd /d "%~dp0"
echo Iniciando o servidor...
echo.
start "" cmd /c "npm run dev"
timeout /t 6 /nobreak >nul
echo Abrindo o navegador em http://localhost:3000
start http://localhost:3000
