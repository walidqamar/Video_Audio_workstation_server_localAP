@echo off
:: Check for administrative privileges
net session >nul 2>&1
if %errorLevel% == 0 (
    echo [OK] Running with Administrator privileges.
) else (
    echo [ERROR] Please right-click this file and select "Run as Administrator".
    pause
    exit /b
)

:: 1. Set Static IP
echo Setting Static IP for WiFi...
netsh interface ip set address name="WiFi" static 192.168.1.100 255.255.255.0 192.168.1.1 1
echo IP Configuration complete.

:: 2. Launch VS Code (Optional, but helpful)
:: If you want the script to open the editor too, uncomment the line below:
:: code .

:: 3. Start Node.js Project
echo Starting Node.js server...
node server.js

pause