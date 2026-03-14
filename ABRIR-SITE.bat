@echo off
cd /d "%~dp0"

REM Remove a pasta .next para evitar erro EINVAL/readlink no Windows (OneDrive)
if exist ".next" (
  echo Limpando cache antigo...
  rmdir /s /q ".next" 2>nul
  if exist ".next" (
    echo Nao foi possivel apagar .next. Feche o Cursor/VS Code e tente de novo.
    pause
    exit /b 1
  )
)

echo Abrindo o navegador em 15 segundos...
start /b cmd /c "timeout /t 15 /nobreak > nul && start http://localhost:3000"

echo.
echo Iniciando servidor em http://localhost:3000
echo Feche esta janela para parar o servidor.
echo.
npm run dev
