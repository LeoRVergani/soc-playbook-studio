@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Iniciando o SOC Playbook Studio...
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-server.ps1" -Port 8080
if errorlevel 1 (
  echo.
  echo Nao foi possivel iniciar na porta 8080.
  echo Tente executar no PowerShell:
  echo powershell -ExecutionPolicy Bypass -File .\start-server.ps1 -Port 8081
  pause
)
