@echo off
cd /d "%~dp0"
echo Starting Vismay XP ... (close this window to stop)
python serve.py
if errorlevel 1 py serve.py
pause
