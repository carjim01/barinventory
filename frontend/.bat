@echo off
echo ==========================================
echo    INICIANDO SISTEMA DE LICORERIA
echo ==========================================
echo.

REM Cambiar al directorio del proyecto
cd /d "%~dp0"

REM Verificar si Python está instalado
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python no está instalado o no está en el PATH
    echo Por favor instala Python desde https://python.org
    pause
    exit /b 1
)

REM Verificar si pip está disponible
pip --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: pip no está disponible
    pause
    exit /b 1
)

echo Verificando dependencias de Python...
cd backend

REM Verificar si las dependencias están instaladas
python -c "import flask, pymysql, jwt, fpdf" >nul 2>&1
if errorlevel 1 (
    echo Instalando dependencias necesarias...
    pip install -r requeriments.txt
    if errorlevel 1 (
        echo ERROR: No se pudieron instalar las dependencias
        echo Verifica que el archivo requeriments.txt existe y es válido
        pause
        exit /b 1
    )
)

echo.
echo Iniciando servidor backend...
echo El servidor backend estará disponible en: http://localhost:5000
echo.

REM Iniciar el servidor Flask en segundo plano
start "Servidor Backend - BarInventory" cmd /k "echo Servidor Backend iniciado... && python app.py"

REM Esperar un momento para que el servidor inicie
echo Esperando que el servidor backend se inicie...
timeout /t 5 /nobreak >nul

REM Cambiar al directorio frontend y crear servidor HTTP simple
cd ..\frontend
echo.
echo Iniciando servidor frontend...
echo El frontend estará disponible en: http://localhost:3000
echo.

REM Crear servidor HTTP simple para el frontend
echo import http.server > temp_server.py
echo import socketserver >> temp_server.py
echo import webbrowser >> temp_server.py
echo import threading >> temp_server.py
echo import time >> temp_server.py
echo. >> temp_server.py
echo PORT = 3000 >> temp_server.py
echo Handler = http.server.SimpleHTTPRequestHandler >> temp_server.py
echo. >> temp_server.py
echo def open_browser(): >> temp_server.py
echo     time.sleep(2) >> temp_server.py
echo     webbrowser.open('http://localhost:3000/login.html') >> temp_server.py
echo. >> temp_server.py
echo threading.Thread(target=open_browser, daemon=True).start() >> temp_server.py
echo. >> temp_server.py
echo with socketserver.TCPServer(("", PORT), Handler) as httpd: >> temp_server.py
echo     print(f"Servidor frontend ejecutándose en http://localhost:{PORT}") >> temp_server.py
echo     httpd.serve_forever() >> temp_server.py

REM Iniciar el servidor frontend en segundo plano
start "Servidor Frontend - BarInventory" cmd /k "echo Servidor Frontend iniciado... && python temp_server.py"

REM Esperar un momento para que ambos servidores se inicien
echo Esperando que ambos servidores se inicien completamente...
timeout /t 3 /nobreak >nul

echo.
echo ==========================================
echo    SISTEMA INICIADO CORRECTAMENTE
echo ==========================================
echo.
echo El sistema está funcionando en:
echo - Frontend: http://localhost:3000/login.html
echo - Backend:  http://localhost:5000
echo.
echo Se abrirá automáticamente en tu navegador...
echo.
echo Para detener el sistema:
echo - Cierra ambas ventanas de servidor (Backend y Frontend)
echo - O presiona Ctrl+C en cada ventana
echo.
echo ¡Disfruta usando BarInventory!
echo.
pause