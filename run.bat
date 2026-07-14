@echo off
title NeuroPath AI Startup
echo ========================================================
echo               NEUROPATH AI STARTUP ENGINE
echo ========================================================
echo.

:: Check Node.js installation
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in your PATH.
    echo Please install Node.js (v18+) and try again.
    pause
    exit /b 1
)

:: Install dependencies if node_modules doesn't exist
if not exist node_modules (
    echo [INFO] node_modules not found. Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
)

:: Sync and Seed database
echo [INFO] Syncing database schema...
call npx prisma db push
if %errorlevel% neq 0 (
    echo [ERROR] Database synchronization failed.
    pause
    exit /b 1
)

echo [INFO] Seeding database with baseline tracks...
call node prisma/seed.js
if %errorlevel% neq 0 (
    echo [WARNING] Seeding failed or warning generated. Check log.
)

:: Start Development Server
echo [INFO] Starting Next.js Dev Server...
echo Open http://localhost:3000 in your browser.
echo.
call npm run dev
