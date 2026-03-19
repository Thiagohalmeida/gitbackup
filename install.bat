@echo off
REM GitHub Sync Mirror - Setup Script
REM Instala dependências e prepara o projeto

echo.
echo ============================================================
echo  GitHub Sync Mirror - Installation
echo ============================================================
echo.

REM Verificar se Node.js está instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao encontrado!
    echo Por favor, instale Node.js em: https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js encontrado: 
node --version

REM Verificar se Git está instalado
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Git nao encontrado!
    echo Por favor, instale Git em: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo [OK] Git encontrado:
git --version

echo.
echo ============================================================
echo  Instalando Backend...
echo ============================================================
echo.

cd backend
call npm install
if %errorlevel% neq 0 (
    echo [ERRO] Falha ao instalar dependências do backend
    pause
    exit /b 1
)

echo [OK] Backend instalado com sucesso!

echo.
echo ============================================================
echo  Instalando Frontend...
echo ============================================================
echo.

cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo [ERRO] Falha ao instalar dependências do frontend
    pause
    exit /b 1
)

echo [OK] Frontend instalado com sucesso!

cd ..

echo.
echo ============================================================
echo  Proximos Passos:
echo ============================================================
echo.
echo 1. Copie o arquivo 'backend\.env.example' para 'backend\.env'
echo 2. Edite 'backend\.env' e adicione seus tokens do GitHub
echo 3. Execute 'start-dev.bat' para iniciar a aplicacao
echo.
echo Para tokens: https://github.com/settings/tokens
echo.
echo ============================================================
echo.

pause
