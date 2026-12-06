#!/bin/sh
# assemble main.js from the parts (edit the _*.js parts, not main.js)
cd "$(dirname "$0")" && { echo "const SEGS = $(tr -d '\n' < ../audio/user/segments_fast.json); const SFXT = $(cat ../build/sfx_times.json);"; cat _head.js _env.js _loft.js _rig.js _shark.js _scene.js; } > main.js && echo "main.js built ($(wc -l < main.js) lines)"
