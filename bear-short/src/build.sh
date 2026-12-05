#!/bin/sh
# assemble main.js from the parts
cd "$(dirname "$0")" && cat _head.js _helpers.js _env.js _loft.js _bearmodel.js _rig.js _bear.js > main.js && echo "main.js built ($(wc -l < main.js) lines)"
