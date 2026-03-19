@echo off
REM GitHub Sync Mirror - Production Start
REM Inicia apenas o backend para usar em produção

echo.
echo ============================================================
echo  GitHub Sync Mirror - Production Mode
echo ============================================================
echo.

REM Verificar se .env existe
if not exist "backend\.env" (
    echo [ERRO] Arquivo 'backend\.env' nao encontrado!
    exit /b 1
)

REM Construir frontend
echo Construindo Frontend...
cd frontend
call npm run build
cd ..

if %errorlevel% neq 0 (
    echo [ERRO] Falha ao construir o frontend
    pause
    exit /b 1
)

echo [OK] Frontend buildado com sucesso!

REM Iniciar Backend
echo.
echo Iniciando Backend (http://localhost:5000)...
cd backend
call npm start

pause
