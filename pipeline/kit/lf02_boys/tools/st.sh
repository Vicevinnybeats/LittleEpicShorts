#!/bin/bash
# stills: st.sh <chapter | from-to | list> <name> [cols] [positions]; builds, then renders in one render slot
cd "$(dirname "$0")/.."; python3 build.py >/dev/null && /home/user/ext/renderslot.sh node tools/sheet.mjs "$1" /home/user/wt-boys/build/lf02/st/$2.jpg ${3:-4} ${4:-0.5} 2>&1 | grep -v "^ *at " | cut -c1-600 | head -20
