@echo off
REM GitHub Sync Mirror - Start Development Servers
REM Abre dois terminais para rodar backend e frontend

echo.
echo ============================================================
echo  GitHub Sync Mirror - Development Mode
echo ============================================================
echo.

REM Verificar se .env existe
if not exist "backend\.env" (
    echo [ERRO] Arquivo 'backend\.env' nao encontrado!
    echo.
    echo Passos:
    echo 1. Copie backend\.env.example para backend\.env
    echo 2. Edite backend\.env e adicione seus tokens do GitHub
    echo 3. Execute novamente este script
    echo.
    pause
    exit /b 1
)

echo [OK] Arquivo backend\.env encontrado!
echo.

REM Iniciar Backend em novo terminal
echo Iniciando Backend (http://localhost:5000)...
start "GitHub Sync Mirror - Backend" cmd /k "cd backend && npm start"

timeout /t 3 /nobreak

REM Iniciar Frontend em novo terminal
echo Iniciando Frontend (http://localhost:5173)...
start "GitHub Sync Mirror - Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ============================================================
echo  Servidores iniciados!
echo ============================================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Pressione enter para fechar esta janela...
echo.

pause
