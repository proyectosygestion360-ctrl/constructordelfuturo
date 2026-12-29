#!/bin/bash
# ligera.sh [crf] : copia ligera de cada vídeo final (imagen recomprimida sin que se note, sonido intacto) para que los 16 quepan en un solo zip de menos de 500 MB → entrega3z/
cd "$(dirname "$0")"; export Q=${1:-26}; mkdir -p entrega3z
ls -S entrega3/*.mp4 | xargs -P 2 -I{} bash -c 'b=$(basename "{}"); [ -f "entrega3z/$b.ok" ] || { ffmpeg -v error -y -i "{}" -map 0:v -map 0:a -c:v libx264 -preset ${P:-slow} -threads 3 -crf $Q -x264-params aq-mode=3:bframes=6:keyint=300 -pix_fmt yuv420p -c:a copy -movflags +faststart "entrega3z/$b" < /dev/null && touch "entrega3z/$b.ok"; echo "$b $(stat -c %s "entrega3z/$b") $(date +%T)"; }'
echo FIN
