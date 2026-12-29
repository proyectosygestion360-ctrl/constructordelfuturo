#!/bin/bash
# suena.sh v : rehace mezcla y máster y se los pone al vídeo ya pintado (sin volver a pintar)
cd "$(dirname "$0")"; v=$1; ./py.sh son_v.py $v 2>&1 | grep -E "efectos [0-9]|justas"; ./py.sh ../cine/maestro.py s/${v}_mix.wav s/${v}_fin.wav 2>&1 | grep LUFS
[ -f fin/$v.mp4 ] && ffmpeg -v error -y -i fin/$v.mp4 -i s/${v}_fin.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart fin/_$v.mp4 && mv fin/_$v.mp4 fin/$v.mp4
