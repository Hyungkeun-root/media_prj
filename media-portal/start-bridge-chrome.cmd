@echo off
setlocal
set "ROOT=%~dp0"
set "EXT=%ROOT%chrome-extension"
set "PROFILE=%ROOT%chrome-bridge-profile"
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"

if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" (
  echo Chrome not found.
  pause
  exit /b 1
)

start "" "%CHROME%" --user-data-dir="%PROFILE%" --disable-extensions-except="%EXT%" --load-extension="%EXT%" --no-first-run --new-window "chrome://extensions"
