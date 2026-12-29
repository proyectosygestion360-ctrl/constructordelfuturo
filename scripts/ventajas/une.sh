#!/bin/bash
# une.sh vídeo : junta los trozos pintados con el sonido masterizado → r/v.mp4
cd "$(dirname "$0")"; v=$1; [ -s r/$v/imagen.ok ] || { echo "falta la imagen"; exit 1; }
for f in $(ls r/$v/??.mp4 | sort); do echo "file '$(basename $f)'"; done > r/$v/l.txt
./py.sh ../cine/maestro.py s/${v}_mix.wav s/${v}_fin.wav > r/$v/maestro.log 2>&1; grep LUFS r/$v/maestro.log
ffmpeg -v error -y -f concat -safe 0 -i r/$v/l.txt -i s/${v}_fin.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart r/$v.mp4 && echo "hecho $(date +%T)" | tee r/$v/fin
