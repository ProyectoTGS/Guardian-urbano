@echo off
setlocal
title Guardia Urbano - Inicio del servidor

cd /d "C:\Users\noahs\Documents\New project" || (
    echo No se pudo abrir la carpeta del proyecto.
    pause
    exit /b 1
)

echo Iniciando servidor...

echo.
timeout /t 1 /nobreak >nul

powershell -NoProfile -Command "Write-Host '*Codigo de reactivacion*: npm run dev' -ForegroundColor Blue"

echo.
timeout /t 2 /nobreak >nul

netsh advfirewall firewall show rule name="Next.js 3000" >nul 2>&1
if errorlevel 1 (
    echo Agregando regla de firewall para el puerto 3000...
    powershell -Command "Start-Process cmd -ArgumentList '/c netsh advfirewall firewall add rule name=\"Next.js 3000\" dir=in action=allow protocol=TCP localport=3000' -Verb RunAs"
)
timeout /t 2 /nobreak >nul

powershell -NoProfile -Command "Write-Host 'Se a establecido la conexion, firewall desactivado en el puerto > 3000' -ForegroundColor Red"

echo.
timeout /t 1 /nobreak >nul

echo -------------------

cmd /k "npx next dev -H 0.0.0.0 -p 3000"