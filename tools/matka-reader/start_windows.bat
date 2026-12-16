@echo off
setlocal
cd /d "%~dp0"

echo.
echo ============================================
echo   MATKA ZIEMIA - OTWARTY AGENT LEKTORSKI
echo ============================================
echo.

where py >nul 2>nul
if errorlevel 1 (
  echo Nie znaleziono launchera Python.
  echo Zainstaluj Python 3.10, 3.11 lub 3.12 i zaznacz Add Python to PATH.
  pause
  exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
  echo Tworzenie srodowiska...
  py -3.11 -m venv .venv 2>nul
  if errorlevel 1 py -3.10 -m venv .venv 2>nul
  if errorlevel 1 py -3.12 -m venv .venv
  if errorlevel 1 (
    echo Nie udalo sie utworzyc srodowiska Python 3.10-3.12.
    pause
    exit /b 1
  )
)

call ".venv\Scripts\activate.bat"
if errorlevel 1 (
  echo Nie udalo sie aktywowac srodowiska.
  pause
  exit /b 1
)

if not exist ".venv\installed.ok" (
  echo Instalowanie otwartego silnika VoxCPM2 i bibliotek...
  python -m pip install --upgrade pip
  python -m pip install -r requirements.txt
  if errorlevel 1 (
    echo Instalacja nie powiodla sie. Sprawdz komunikat bledu powyzej.
    pause
    exit /b 1
  )
  echo ready>.venv\installed.ok
)

echo.
echo 1 - probka: tylko prolog
echo 2 - caly audiobook
echo.
set /p MODE="Wybierz 1 lub 2: "

if "%MODE%"=="1" (
  python agent.py --preview --device auto
) else if "%MODE%"=="2" (
  python agent.py --device auto
) else (
  echo Nie wybrano poprawnej opcji.
)

echo.
echo Wynik znajdziesz w folderze audio w glownym katalogu repozytorium.
pause
