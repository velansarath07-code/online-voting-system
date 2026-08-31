@echo off
title VoteManager Pro - Python Backend Server
echo ============================================================
echo      VoteManager Pro - Online Voting System Backend
echo ============================================================
echo.
echo [1/2] Checking Python environment...
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH!
    echo Please install Python 3.10+ from python.org
    pause
    exit /b 1
)

echo [2/2] Launching Backend REST API Server...
echo.
echo Server running at: http://localhost:5000
echo Open http://localhost:5000 in your browser to use the app!
echo Press Ctrl+C to stop the server.
echo.
python server.py
pause
