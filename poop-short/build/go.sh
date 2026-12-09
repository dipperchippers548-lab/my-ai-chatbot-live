#!/bin/bash
# assemble main.js from parts
cd "$(dirname "$0")/.." && cat src/char.part.js build/base.js build/helpers_lp.js build/roomlp.js build/office_lib.js build/slip_lib.js build/burp_lib.js build/burp_shots.js > src/main.js
