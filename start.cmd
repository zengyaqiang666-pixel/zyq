@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found. Install Node.js or run server.mjs with the bundled Codex Node.js.
  pause
  exit /b 1
)
if not defined ZAOBIAN_PORT set "ZAOBIAN_PORT=4317"
if not defined ZAOBIAN_HOST set "ZAOBIAN_HOST=127.0.0.1"
start "" powershell.exe -NoProfile -WindowStyle Hidden -Command "$address=$env:ZAOBIAN_HOST; if($address -eq '0.0.0.0'){$address='127.0.0.1'}; $u='http://'+$address+':'+$env:ZAOBIAN_PORT+'/'; for($i=0;$i -lt 25;$i++){try{$null=Invoke-WebRequest -UseBasicParsing $u -TimeoutSec 1; Start-Process $u; break}catch{Start-Sleep -Milliseconds 200}}"
node server.mjs
pause
