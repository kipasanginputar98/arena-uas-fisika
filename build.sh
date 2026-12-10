#!/bin/sh
# Gabungkan sumber menjadi index.html (satu file mandiri)
cd "$(dirname "$0")"
{ cat src/head.html; echo "<script>"; cat src/data/00_topics.js src/data/misi.js; for i in 01 02 03 04 05 06 07 08 09 10 11 12 13 14; do cat src/data/$i.js; done; cat src/engine.js src/game.js src/simcore.js src/sims.js src/simquiz.js src/boot.js; echo "</script></body></html>"; } > index.html
