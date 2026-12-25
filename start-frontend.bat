@echo off
cd /d "%~dp0frontend"
call npm install
echo Site AfriDoll sur http://localhost:5173
call npm run dev
