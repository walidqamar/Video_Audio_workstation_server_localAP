@echo off
netsh interface ip set address static name="WiFi" 192.168.1.100 255.255.255.0 192.168.1.1
node server.js
