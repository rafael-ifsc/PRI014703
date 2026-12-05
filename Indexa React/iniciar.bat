@echo off
REM Inicia o Indexa: API (json-server, porta 3001) + app React (Vite, porta 5173)
cd /d "%~dp0"
set "PATH=%PATH%;%LOCALAPPDATA%\Programs\nodejs"

if not exist node_modules (
  echo Instalando dependencias...
  call npm install
)

start "Indexa API (json-server)" cmd /k npm run server
start "Indexa App (Vite)" cmd /k npm run dev -- --open
