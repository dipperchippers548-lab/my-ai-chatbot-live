#!/bin/sh
# assemble main.js from the parts (edit the _*.js parts, not main.js)
cd "$(dirname "$0")" && { echo "const SEGS = $(cat ../audio/user/segments_fast.json | tr -d '\n');"; cat _head.js _env.js _loft.js _rig.js _gorilla.js _scene.js; } > main.js && echo "main.js built ($(wc -l < main.js) lines)"
