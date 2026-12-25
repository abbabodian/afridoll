#!/usr/bin/env bash
# Lance le backend Flask d'AfriDoll
cd "$(dirname "$0")/backend" || exit 1
python3 -m venv venv 2>/dev/null
source venv/bin/activate 2>/dev/null || true
pip install -q -r requirements.txt
if [ ! -f afridoll.db ]; then python seed.py; fi
echo "➡  API AfriDoll sur http://localhost:5000"
python app.py
