@echo off
REM Sources Studios Backend Setup Script for Windows
REM This script installs dependencies and starts the backend server

echo.
echo ╔════════════════════════════════════════════╗
echo ║  Sources Studios Backend Setup Script      ║
echo ╚════════════════════════════════════════════╝
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed!
    echo Please download and install Node.js from: https://nodejs.org
    echo After installation, run this script again.
    pause
    exit /b 1
)

echo ✓ Node.js detected: 
node --version

REM Navigate to backend directory
cd backend
if errorlevel 1 (
    echo ❌ Error: Could not find backend directory
    echo Make sure you're running this script from the "sources studios" folder
    pause
    exit /b 1
)

echo.
echo Installing dependencies...
echo.

REM Install dependencies
npm install
if errorlevel 1 (
    echo ❌ Error installing dependencies
    pause
    exit /b 1
)

echo.
echo ✓ Dependencies installed successfully!
echo.
echo ╔════════════════════════════════════════════╗
echo ║  Setup Complete!                          ║
echo ║                                            ║
echo ║  Next steps:                               ║
echo ║  1. Edit backend\.env with your keys       ║
echo ║  2. Run: npm run dev                       ║
echo ║  3. Keep the server running                ║
echo ║  4. Open your website in browser           ║
echo ╚════════════════════════════════════════════╝
echo.

REM Ask if user wants to start the server
set /p start="Start backend server now? (y/n): "
if /i "%start%"=="y" (
    echo.
    echo Starting backend server...
    echo Press Ctrl+C to stop the server
    echo.
    npm run dev
) else (
    echo.
    echo To start the backend server, run:
    echo   cd backend
    echo   npm run dev
)

pause
