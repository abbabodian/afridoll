#!/usr/bin/env bash
# Lance le frontend React d'AfriDoll
cd "$(dirname "$0")/frontend" || exit 1
npm install
echo "➡  Site AfriDoll sur http://localhost:5173"
npm run dev
