@echo off
title UniPaper Vault Launcher
cd /d "%~dp0"

echo ==========================================================
echo           Starting UniPaper Vault (Full Stack)
echo ==========================================================
echo.

:: Clean stale Vite optimization cache if present
if exist "client\node_modules\.vite" (
    echo [*] Clearing stale Vite cache...
    rmdir /s /q "client\node_modules\.vite"
)

echo [*] Launching Backend (Flask) on port 5000...
start "UniPaper Backend" cmd /k "cd server_python && call ..\.venv\Scripts\activate.bat && python app.py"

echo [*] Launching Frontend (React/Vite) on port 5174...
start "UniPaper Frontend" cmd /k "cd client && npm run dev"

echo [*] Waiting for services to initialize...
ping 127.0.0.1 -n 5 >nul

echo [*] Opening browser to http://localhost:5174 ...
start http://localhost:5174

echo.
echo ==========================================================
echo   Website running at: http://localhost:5174
echo ==========================================================
echo.
echo Two windows ('UniPaper Backend' and 'UniPaper Frontend') are running.
echo Keep them open while using the website.
echo.
pause
