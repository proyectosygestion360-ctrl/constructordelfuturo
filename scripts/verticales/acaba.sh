#!/bin/bash
# acaba.sh <anuncio> <nombre final> : maestro de sonido y vídeo final
cd "$(dirname "$0")"; a=$1; n=$2; mkdir -p listos
(cd ../cine && ../b3d/bin/python maestro.py ../fan/mix_$a.wav ../fan/fin_$a.wav)
ffmpeg -y -v error -framerate 24 -i f_$a/%05d.jpg -i fin_$a.wav -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest listos/$n.mp4
ffmpeg -y -v error -i listos/$n.mp4 -vf scale=540:-2 -c:v libx264 -crf 27 -preset veryfast -c:a aac -b:a 128k listos/${n}_rev.mp4; ls -la listos/$n.mp4 listos/${n}_rev.mp4 | awk '{print $5,$9}'
