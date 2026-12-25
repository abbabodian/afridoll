@echo off
cd /d "%~dp0backend"
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
if not exist afridoll.db ( python seed.py )
echo API AfriDoll sur http://localhost:5000
python app.py
